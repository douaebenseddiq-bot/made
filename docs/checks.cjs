const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async()=>{
  const browser = await chromium.launch({channel:process.env.CHANNEL||"msedge"});
  const base = "http://localhost:8000/";
  try {
    const page=await browser.newPage({viewport:{width:320,height:720}});
    page.setDefaultTimeout(15000);
    page.on("console",msg=>{if(msg.type()==="error") console.log(msg.text())});
    page.context().on("response",r=>{if(r.status()>=400)console.log(r.status(),r.url())});
    const go=async(path,selector)=>{
      await page.goto(base+path);
      await page.locator(selector).first().waitFor();
    };
    await go("",".hero");
    await page.keyboard.press("Tab");
    assert(await page.locator(".skip").evaluate(n=>n===document.activeElement));
    await page.keyboard.press("Enter");
    await page.locator(".menu-button").focus();
    await page.keyboard.press("Enter");
    await page.waitForSelector("#menu.is-open");
    await page.keyboard.press("Escape");
    assert(await page.locator("#menu").isHidden());
    await page.evaluate(()=>Promise.race([navigator.serviceWorker.ready.then(()=>true),
      new Promise((_,reject)=>setTimeout(()=>reject(new Error("Worker did not install")),25000))]));
    await page.reload();
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    console.log("Worker active");
    await page.context().setOffline(true);
    await go("product.html?id=p025","#related article");
    await page.locator(".frame img").evaluate(img=>img.decode());
    await page.waitForSelector(".offline");
    await page.context().setOffline(false);
    await go("dashboard.html","#auth");
    assert.match(page.url(),/creator-login/);
    await go("profile.html","#auth");
    await page.fill("[name=email]","user@app.com");
    await page.fill("[name=password]","wrong");
    await page.click("#auth button");
    await page.waitForSelector("#form-error:not(:empty)");
    await go("cart.html","#cart p");
    await go("checkout.html","#summary");
    assert(await page.locator("#checkout").isHidden());
    await go("product.html?id=missing",".detail h1");
    assert.equal(await page.locator("[data-action=add]").count(),0);
    await go("product.html?id=p002","#actions button");
    assert(await page.locator("#actions [data-action=add]").isDisabled());
    await go("catalog.html","#search");
    await page.keyboard.press("/");
    assert(await page.locator("#search").evaluate(n=>n===document.activeElement));
    await page.fill("#search","Tide");
    await page.waitForURL("**/catalog.html?q=Tide");
    await page.reload();
    await page.waitForSelector("#catalog article");
    assert.equal(await page.locator("#catalog article").count(),1);
    await go("product.html?id=p001","#sizes");
    for(let i=0;i<7;i++) await page.click("#actions [data-action=add]");
    await page.locator("#sizes input").last().check();
    await page.click("#actions [data-action=add]");
    assert(await page.locator("#actions [data-action=add]").isDisabled());
    await go("cart.html",".row");
    assert.deepEqual(await page.locator(".row input").evaluateAll(nodes=>nodes.map(n=>n.value)),["7","1"]);
    console.log("PASS offline, keyboard, guards, validation, empty/unknown, search reload and shared stock");
  } finally { await browser.close(); }
})();
