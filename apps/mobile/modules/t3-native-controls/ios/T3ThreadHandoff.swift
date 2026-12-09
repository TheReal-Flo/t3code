import Foundation

/// Offers the open thread to the user's other Apple devices. The Mac app continues the activity
/// type; anywhere else Handoff opens `webpageURL` in the browser.
enum T3ThreadHandoff {
  private static var activity: NSUserActivity?

  static func set(type: String, url: String) {
    guard let webpageURL = URL(string: url), webpageURL.scheme == "https" else { return }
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

  /// Only the screen that offered `url` withdraws it, so a newly opened thread keeps its offer.
  static func clear(url: String) {
    guard activity?.webpageURL?.absoluteString == url else { return }
    activity?.invalidate()
    activity = nil
  }
}
