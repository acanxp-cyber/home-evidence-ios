import UIKit
import Capacitor
import WebKit

/// Owns the WebView so native services (StoreKit, share sheet) can attach to it.
final class HomeEvidenceViewController: CAPBridgeViewController {

    override func viewDidLoad() {
        super.viewDidLoad()
        StoreBridge.shared.attach(to: webView)
        webView?.allowsBackForwardNavigationGestures = false
        webView?.isOpaque = false
        webView?.backgroundColor = UIColor(red: 0.969, green: 0.961, blue: 0.937, alpha: 1)
        webView?.scrollView.bounces = true
        webView?.scrollView.contentInsetAdjustmentBehavior = .always
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        StoreBridge.shared.attach(to: webView)
    }
}
