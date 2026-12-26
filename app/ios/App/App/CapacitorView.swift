import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public final class Coordinator {
        var loading: NSKeyValueObservation?
    }

    public func makeCoordinator() -> Coordinator { Coordinator() }

    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        let controller = CAPBridgeViewController()
        controller.loadViewIfNeeded()
        guard let web = controller.webView else { return controller }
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
