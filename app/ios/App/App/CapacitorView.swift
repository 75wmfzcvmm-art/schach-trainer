import SwiftUI
import Capacitor
import WebKit

public struct CapacitorView: UIViewControllerRepresentable {
    public final class Coordinator {
        var loading: NSKeyValueObservation?
        var dialogs: GermanDialogs?
    }

    public func makeCoordinator() -> Coordinator { Coordinator() }

    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        let controller = ZugzyViewController()
        controller.loadViewIfNeeded()
        guard let web = controller.webView else { return controller }
        context.coordinator.dialogs = GermanDialogs(capacitor: web.uiDelegate, controller: controller)
        web.uiDelegate = context.coordinator.dialogs
        // Gleiche Farbe wie der Startbildschirm, hell und dunkel: kein Aufblitzen, bis die App gezeichnet ist.
        let background = UIColor(named: "LaunchBackground")
        web.isOpaque = false
        web.backgroundColor = background
        web.scrollView.backgroundColor = background
        // Das Logo bleibt stehen, bis die Seite geladen ist. Sonst wäre der Bildschirm auf langsamen Geräten so lange leer.
        if let start = UIStoryboard(name: "LaunchScreen", bundle: nil).instantiateInitialViewController()?.view {
            start.frame = web.bounds
            start.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            start.isUserInteractionEnabled = false
            web.addSubview(start)
            context.coordinator.loading = web.observe(\.isLoading, options: [.old, .new]) { _, change in
                guard change.oldValue == true, change.newValue == false else { return }
                UIView.animate(withDuration: 0.2, animations: { start.alpha = 0 }, completion: { _ in start.removeFromSuperview() })
            }
        }
        return controller
    }

    public func updateUIViewController(_ controller: CAPBridgeViewController, context: Context) {}
}

/// Capacitor beschriftet Rückfragen (`confirm`) fest mit „Cancel“ und „Ok“. Hier stehen deutsche Knöpfe, alles andere macht weiter Capacitor.
final class GermanDialogs: NSObject, WKUIDelegate {
    private weak var capacitor: (any WKUIDelegate)?
    private weak var controller: UIViewController?

    init(capacitor: (any WKUIDelegate)?, controller: UIViewController) {
        self.capacitor = capacitor
        self.controller = controller
    }

    override func responds(to selector: Selector!) -> Bool {
        super.responds(to: selector) || capacitor?.responds(to: selector) == true
    }

    override func forwardingTarget(for selector: Selector!) -> Any? { capacitor }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping @MainActor @Sendable (Bool) -> Void) {
        guard let controller, controller.presentedViewController == nil else { return completionHandler(false) }
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Abbrechen", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        controller.present(alert, animated: true)
    }
}
