internal import Foundation

/// Offers the open thread to the user's other Apple devices. The Mac app continues the activity
/// type; anywhere else Handoff opens `webpageURL` in the browser.
final class T3Handoff {
  static let shared = T3Handoff()

  private var activity: NSUserActivity?

  func set(type: String, url: String?) {
    guard let url, let webpageURL = URL(string: url), webpageURL.scheme == "https" else {
      activity?.invalidate()
      activity = nil
      return
    }
    if let activity, activity.activityType == type, activity.webpageURL == webpageURL {
      activity.becomeCurrent()
      return
    }
    activity?.invalidate()
    let next = NSUserActivity(activityType: type)
    next.webpageURL = webpageURL
    next.isEligibleForHandoff = true
    next.becomeCurrent()
    activity = next
  }
}
