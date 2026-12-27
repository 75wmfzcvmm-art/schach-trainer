import AuthenticationServices
import Capacitor
import CryptoKit
import Security
import StoreKit

/// Anmelden auf dem iPhone: „Mit Apple anmelden“, sicheres Systemfenster für Google und der Schlüsselbund für die
/// Zugangsschlüssel. Außerdem die Bewertungsfrage von Apple. Gegenstück: src/native/ios.ts.
@objc(KontoPlugin)
final class KontoPlugin: CAPInstancePlugin, CAPBridgedPlugin {
    let identifier = "KontoPlugin"
    let jsName = "Konto"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(#selector(apple(_:)), returnType: .promise),
        CAPPluginMethod(#selector(web(_:)), returnType: .promise),
        CAPPluginMethod(#selector(lesen(_:)), returnType: .promise),
        CAPPluginMethod(#selector(schreiben(_:)), returnType: .promise),
        CAPPluginMethod(#selector(bewerten(_:)), returnType: .promise)
    ]
    private static let cancelled = "login_cancelled"
    private var appleCall: CAPPluginCall?
    private var webSession: ASWebAuthenticationSession?

    // MARK: Bewertung

    @objc func bewerten(_ call: CAPPluginCall) {
        Task { @MainActor in
            if let scene = UIApplication.shared.connectedScenes.first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene {
                AppStore.requestReview(in: scene)
            }
            call.resolve()
        }
    }

    // MARK: Apple

    @objc func apple(_ call: CAPPluginCall) {
        guard let nonce = call.getString("nonce"), nonce.count >= 16 else { return call.reject("error") }
        DispatchQueue.main.async {
            guard self.appleCall == nil else { return call.reject("error") }
            self.appleCall = call
            let request = ASAuthorizationAppleIDProvider().createRequest()
            request.requestedScopes = [.email]   // kein Name: Zugzy braucht ihn nicht
            // Apple bekommt nur die Prüfsumme; Supabase vergleicht sie mit dem Original. So gilt die Antwort nur für diese Anmeldung.
            request.nonce = SHA256.hash(data: Data(nonce.utf8)).map { String(format: "%02x", $0) }.joined()
            let controller = ASAuthorizationController(authorizationRequests: [request])
            controller.delegate = self
            controller.presentationContextProvider = self
            controller.performRequests()
        }
    }

    // MARK: Google

    @objc func web(_ call: CAPPluginCall) {
        guard let text = call.getString("url"), let url = URL(string: text), Self.allowed(url),
              let scheme = Bundle.main.bundleIdentifier else { return call.reject("error") }
        DispatchQueue.main.async { [weak self] in
            guard let self, self.webSession == nil else { return call.reject("error") }
            let session = ASWebAuthenticationSession(url: url, callbackURLScheme: scheme) { [weak self] back, error in
                self?.webSession = nil
                if let back { return call.resolve(["url": back.absoluteString]) }
                let stopped = (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin
                call.reject(stopped ? Self.cancelled : "error")
            }
            session.presentationContextProvider = self
            self.webSession = session
            if !session.start() { self.webSession = nil; call.reject("error") }
        }
    }

    private static func allowed(_ url: URL) -> Bool {
        #if DEBUG
        if url.scheme == "http", url.host == "localhost" { return true }   // Testserver: e2e-konto/server.mjs
        #endif
        return url.scheme == "https"
    }

    // MARK: Schlüsselbund

    /// Nur auf diesem Gerät und nur bei entsperrtem iPhone lesbar, nicht in Sicherungen.
    private static let item: [CFString: Any] = [
        kSecClass: kSecClassGenericPassword, kSecAttrService: "app.zugzy.konto", kSecAttrAccount: "sitzung"
    ]

    @objc func lesen(_ call: CAPPluginCall) {
        var found: CFTypeRef?
        let query = Self.item.merging([kSecReturnData: true, kSecMatchLimit: kSecMatchLimitOne]) { $1 }
        switch SecItemCopyMatching(query as CFDictionary, &found) {
        case errSecSuccess: call.resolve(["wert": (found as? Data).flatMap { String(data: $0, encoding: .utf8) } ?? ""])
        case errSecItemNotFound: call.resolve(["wert": ""])
        default: call.reject("offline")
        }
    }

    @objc func schreiben(_ call: CAPPluginCall) {
        let value = call.getString("wert") ?? ""
        if value.isEmpty {
            let status = SecItemDelete(Self.item as CFDictionary)
            return status == errSecSuccess || status == errSecItemNotFound ? call.resolve() : call.reject("error")
        }
        // Überschreiben statt löschen und neu anlegen: Sonst ginge bei einem Abbruch dazwischen die Anmeldung verloren.
        let content: [CFString: Any] = [
            kSecValueData: Data(value.utf8), kSecAttrAccessible: kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        ]
        var status = SecItemUpdate(Self.item as CFDictionary, content as CFDictionary)
        if status == errSecItemNotFound { status = SecItemAdd(Self.item.merging(content) { $1 } as CFDictionary, nil) }
        status == errSecSuccess ? call.resolve() : call.reject("error")
    }
}

extension KontoPlugin: ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding, ASWebAuthenticationPresentationContextProviding {
    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        defer { appleCall = nil }
        guard let credential = authorization.credential as? ASAuthorizationAppleIDCredential,
              let token = credential.identityToken.flatMap({ String(data: $0, encoding: .utf8) }),
              let code = credential.authorizationCode.flatMap({ String(data: $0, encoding: .utf8) }) else {
            appleCall?.reject("error")
            return
        }
        appleCall?.resolve(["idToken": token, "code": code])
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        appleCall?.reject((error as? ASAuthorizationError)?.code == .canceled ? Self.cancelled : "error")
        appleCall = nil
    }

    private var window: ASPresentationAnchor { bridge?.viewController?.view.window ?? ASPresentationAnchor() }
    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { window }
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { window }
}

/// Meldet das eigene Plugin an, bevor die Seite lädt.
final class ZugzyViewController: CAPBridgeViewController {
    override func capacitorDidLoad() { bridge?.registerPluginInstance(KontoPlugin()) }
}
