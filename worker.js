chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(m!=='sync'||s.origin!=='https://dhruvdevel.github.io'||!new URL(s.url).pathname.startsWith('/stride/'))return
 chrome.tabs.query({url:'https://leetcode.com/*'}).then(t=>chrome.tabs.sendMessage(t[0].id,'read')).then(reply).catch(()=>reply({error:'Open or reload a signed-in LeetCode tab.'}))
 return true
})
