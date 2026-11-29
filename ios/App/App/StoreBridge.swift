import Foundation
import StoreKit
import WebKit
import UIKit

/// StoreKit 2 bridge for the web layer.
///
/// Contract with `src/lib/iap.ts`:
///   JS  -> window.webkit.messageHandlers.homeEvidenceStore.postMessage({ action, productId })
///   Swift -> window.__homeEvidenceStore.resolve({ status, productId, expiresAt, message })
///
/// Apple is the merchant of record. The app never asks for a card, never stores
/// a receipt and never unlocks from a license key.
final class StoreBridge: NSObject, WKScriptMessageHandler {

    static let shared = StoreBridge()

    static let portfolioIds = [
        "com.homeevidence.portfolio.monthly",
        "com.homeevidence.portfolio.annual",
        "com.homeevidence.portfolio.lifetime"
    ]
    private let defaultProduct = "com.homeevidence.portfolio.annual"

    private weak var webView: WKWebView?
    private var updatesTask: Task<Void, Never>?

    func attach(to webView: WKWebView?) {
        guard let webView = webView else { return }
        self.webView = webView
        let controller = webView.configuration.userContentController
        controller.removeScriptMessageHandler(forName: "homeEvidenceStore")
        controller.add(self, name: "homeEvidenceStore")
        listenForTransactions()
    }

    // MARK: - JS messages

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "homeEvidenceStore",
              let body = message.body as? [String: Any] else { return }
        let action = body["action"] as? String ?? ""
        switch action {
        case "purchase":
            let productId = body["productId"] as? String ?? defaultProduct
            if #available(iOS 15.0, *) { purchase(productId) } else { resolve(failure("This device needs iOS 15 or later.")) }
        case "restore":
            if #available(iOS 15.0, *) { restore() } else { resolve(failure("This device needs iOS 15 or later.")) }
        case "manage":
            openManageSubscriptions()
        default:
            break
        }
    }

    // MARK: - Purchase

    @available(iOS 15.0, *)
    private func purchase(_ productId: String) {
        guard StoreBridge.portfolioIds.contains(productId) else {
            resolve(failure("Unknown product."))
            return
        }
        Task {
            do {
                let products = try await Product.products(for: [productId])
                guard let product = products.first else {
                    resolve(failure("This plan is not available in the store yet."))
                    return
                }
                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    let transaction = try StoreBridge.verified(verification)
                    await transaction.finish()
                    resolve(success(productId: transaction.productID, expiresAt: transaction.expirationDate))
                case .userCancelled:
                    resolve(["status": "cancelled"])
                case .pending:
                    resolve(failure("Purchase is pending approval."))
                @unknown default:
                    resolve(failure("Unknown purchase result."))
                }
            } catch {
                resolve(failure(error.localizedDescription))
            }
        }
    }

    // MARK: - Restore

    @available(iOS 15.0, *)
    private func restore() {
        Task {
            var bestProduct: String?
            var bestExpiry: Date?
            for await result in Transaction.currentEntitlements {
                guard case .verified(let transaction) = result else { continue }
                guard StoreBridge.portfolioIds.contains(transaction.productID),
                      transaction.revocationDate == nil else { continue }
                if let expiry = transaction.expirationDate, expiry < Date() { continue }
                let candidate = transaction.expirationDate ?? Date.distantFuture
                if bestProduct == nil || candidate > (bestExpiry ?? Date.distantFuture) {
                    bestProduct = transaction.productID
                    bestExpiry = transaction.expirationDate
                }
            }
            if let product = bestProduct {
                resolve(success(productId: product, expiresAt: bestExpiry))
            } else {
                resolve(failure("No previous Portfolio purchase found on this Apple Account."))
            }
        }
    }

    @available(iOS 15.0, *)
    private func listenForTransactions() {
        updatesTask?.cancel()
        updatesTask = Task {
            for await result in Transaction.updates {
                guard case .verified(let transaction) = result else { continue }
                await transaction.finish()
                if StoreBridge.portfolioIds.contains(transaction.productID) {
                    resolve(success(productId: transaction.productID, expiresAt: transaction.expirationDate))
                }
            }
        }
    }

    private func openManageSubscriptions() {
        guard let url = URL(string: "https://apps.apple.com/account/subscriptions") else { return }
        DispatchQueue.main.async {
            UIApplication.shared.open(url)
        }
    }

    // MARK: - Responses

    private func success(productId: String, expiresAt: Date?) -> [String: Any] {
        var payload: [String: Any] = ["status": "success", "productId": productId]
        if let expiresAt = expiresAt {
            let formatter = ISO8601DateFormatter()
            formatter.formatOptions = [.withInternetDateTime]
            payload["expiresAt"] = formatter.string(from: expiresAt)
        }
        return payload
    }

    private func failure(_ message: String) -> [String: Any] {
        ["status": "failed", "message": message]
    }

    private func resolve(_ payload: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: payload, options: []),
              var json = String(data: data, encoding: .utf8) else { return }
        json = json.replacingOccurrences(of: "\u{2028}", with: "\\u2028")
                   .replacingOccurrences(of: "\u{2029}", with: "\\u2029")
        let script = "window.__homeEvidenceStore && window.__homeEvidenceStore.resolve(\(json));"
        DispatchQueue.main.async { [weak self] in
            self?.webView?.evaluateJavaScript(script, completionHandler: nil)
        }
    }

    static func verified<T>(_ result: VerificationResult<T>) throws -> T {
        switch result {
        case .verified(let safe):
            return safe
        case .unverified(_, let error):
            throw error
        }
    }
}
