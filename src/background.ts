// Background service worker for Consciously Extension

// @ts-ignore
chrome.action.onClicked.addListener((tab: any) => {
  // Open the focus app in a new tab
  // @ts-ignore
  chrome.tabs.create({
    // @ts-ignore
    url: chrome.runtime.getURL('newtab.html')
  });
});

// Handle installation
// @ts-ignore
chrome.runtime.onInstalled.addListener(() => {
  console.log('Consciously Extension installed');
});

// Handle messages from content scripts or popup
// @ts-ignore
chrome.runtime.onMessage.addListener((request: any, sender: any, sendResponse: any) => {
  if (request.action === 'openFocusApp') {
    // @ts-ignore
    chrome.tabs.create({
      // @ts-ignore
      url: chrome.runtime.getURL('newtab.html')
    });
    sendResponse({ success: true });
  }
  return true;
}); 