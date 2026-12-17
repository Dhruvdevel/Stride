let busy=false
async function sync(){
 if(document.hidden||busy)return
 busy=true
 try{window.postMessage({stride:await chrome.runtime.sendMessage('sync')},location.origin)}finally{busy=false}
}
window.addEventListener('focus',sync)
document.addEventListener('visibilitychange',sync)
setInterval(sync,180000)
sync()
