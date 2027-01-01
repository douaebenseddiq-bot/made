// Run from project root with Playwright and the local server running.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = "http://localhost:8000/";
const widths = [320,390,768,1024,1440];

async function exercise(browser,lang,theme) {
  const p = await browser.newPage({colorScheme:theme,reducedMotion:"reduce",serviceWorkers:"block"});
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror",e=>errors.push(e.stack));
  p.on("response",r=>{ if(r.status()>=400) errors.push(r.url()); });
  p.on("dialog",d=>d.accept());
  const at = s=>p.locator(s).first();
  const click = s=>at(s).click();
  const fill = (name,value)=>at("main [name="+name+"]").fill(value);
  const ready = async s=>at(s).waitFor({state:"attached"});
  const go = async (url,s="footer")=>{await p.goto(base+url); await ready(s);};
  const login = async creator=>{
    await go(creator?"creator-login.html":"login.html");
    const id = creator?"admin":"user";
    await fill("email",id+"@app.com");
    await fill("password",id+"123");
    await click("#auth button");
    await ready(creator?"#mine":"#info dt");
  };
  const logout = async ()=>{
    if(await at(".menu-button").isVisible()) await click(".menu-button");
    await click("[data-nav=logout]");
    await ready(".hero");
  };
  async function layout(name) {
    for(const width of widths) {
      await p.setViewportSize({width,height:900});
      await p.mouse.move(0,0);
      const overflow = await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      if(overflow) errors.push([name,width,overflow]);
      if((width===390||width===1440) && (lang==="fr"&&theme==="light" || lang==="ar"&&theme==="dark") &&
         ["home","catalog","product","dashboard","login"].includes(name)){
        await p.screenshot({path:"docs/screenshots/"+(lang==="fr"?"":"ar-")+name+width+".jpg",quality:87});
      }
    }
    assert.equal(await at("html").getAttribute("dir"),lang==="ar"?"rtl":"ltr");
    assert.equal(await at("html").getAttribute("data-theme"),theme);
  }
  try {
    await go("");
    assert.equal(await at("html").getAttribute("lang"),"fr");
    if(lang!=="fr"){
      await at(".language").selectOption(lang);
      await ready("html[lang="+lang+"] footer");
    }
    await click("[data-nav=theme]");
    await click("[data-nav=theme]");
    await layout("home");
    assert.equal(await p.locator("header a[href='orders.html']").count(),0);
    await click("#choices button[value=cat-rugs]");
    assert.equal(await p.locator("#featured article").count(),2);
    for(const name of ["about","faq","404","design-system","contact"]){
      await go(name+".html"); await layout(name);
    }
    await fill("name","Demo"); await fill("email","test@example.org"); await fill("message","Hello");
    await click("#contact button"); await ready("output:not(:empty)");
    await go("creator.html?id=collection");assert.equal(await p.locator("#works article").count(),25); await layout("creator");
    await go("catalog.html","#catalog article"); await layout("catalog");
    await at("#category").selectOption("cat-jewelry");
    assert.equal(await p.locator("#catalog article").count(),4);
    await click("#clear");
    await click("#pager button:last-child");
    assert.match(p.url(),/page=2/);
    await at("#category").selectOption("cat-objects"); await click("#stock");
    await at("#sort").selectOption("low");
    await at("#search").fill("no results here");
    await ready("#catalog:empty"); await click("#clear");
    await click("button[data-id=p013][data-action=wish]");
    await go("wishlist.html","#wishlist article"); await layout("wishlist");
    await click("[data-action=add]"); await ready("#related article"); await layout("product");
    await click(".thumbs button:last-child"); await ready(".frame.zoom");
    await click("#actions [data-action=add]");
    await click("#sizes label:last-child input"); await click("#actions [data-action=add]");
    await go("cart.html",".row"); await layout("cart");
    assert.equal(await p.locator(".row").count(),2);
    await click("[data-quantity='2']"); await click("[data-action=remove]");
    await go("checkout.html"); await layout("checkout");
    async function order(){
      await fill("name","Test");await fill("email","guest@example.org");await click("#checkout button");
      await ready("#orders section"); assert.match(await at("#orders").innerText(),/DH/);
    }
    await order(); await layout("orders");
    await go("signup.html"); await layout("signup"); await click("#auth button"); await ready("[aria-invalid=true]");
    await fill("name","Local");await fill("email","local@example.org");await fill("password","demotest");await fill("confirm","demotest");
    await click("#auth button");await ready("#wishlist article");await layout("profile");
    await click("[data-action=wish]");await ready("#wishlist:empty");await logout();
    await go("login.html"); await layout("login"); await login(false);
    await go("product.html?id=p003");await click("#actions [data-action=wish]");await click("#actions [data-action=add]");
    await go("checkout.html");await order();await logout();
    await login(true);await layout("studio");
    await fill("name","Vase");await fill("description","Clay");await fill("price","14");await fill("stock","3");
    await click("#product button");await ready("td:text-is('Vase')");
    await click("tr:has-text('Vase') [data-action=edit]"); await fill("name","Vase II");await click("#product button");
    await click("tr:has-text('Vase II') [data-action=delete]");
    await click(".sidebar a[href='dashboard.html']");await ready("#chart-type");await layout("dashboard");
    for(const type of ["0","1","2","3","4"]){
      await at("#chart-type").selectOption(type);
      assert.equal(await p.locator(".chart svg").count(),1);
    }
    await at(".filters select").selectOption("30");
    await p.locator(".filters select").nth(1).selectOption("cat-prints");
    const download=p.waitForEvent("download");
    await click(".filters button");assert.equal((await download).suggestedFilename(),"sales.csv");
    for(const entity of ["orders","users","creators","categories"]){
      await click(".sidebar a[href$='="+entity+"']");await ready("main form");await p.waitForURL("**/manage.html?entity="+entity);
      await layout(entity);await p.locator(".filters select").last().selectOption("25");await click("th button");await at(".filters input").fill("xxxxx");
      await ready("tbody:empty");await at(".filters input").fill("");await ready("tbody tr");
      const add = async()=>{await click("main form button");await ready("main .toast:not(:empty), body>.toast:not(:empty)")};
      if(entity==="orders") await fill("quantity","4");
      else await fill("name","Demo");
      if(entity==="users"){await fill("email","extra@example.org");await fill("password","testpassword")}
      if(entity==="creators")await fill("bio","Local bio");
      await add();
      const row=entity==="orders"?"tr:has-text('100')":"tr:has-text('Demo')";
      if(entity!=="orders"){
        await click(row+" button");await fill("name","Revised");await add();
        await click("tr:has-text('Revised') button:last-child");
      } else {
        await click("tbody button"); await at("form select").selectOption("Shipped");await add();
        await click("tbody tr:last-child button:last-child");
      }
    }
    await click("[data-nav=mode]");await ready("#catalog");
    await go("product.html?id=p005");await click("#actions [data-action=add]");
    await go("checkout.html");await order();
    await click("[data-nav=mode]");await ready("#mine");await logout();
    assert.deepEqual(errors,[]);
    console.log("PASS",lang,theme);
  } catch(e){
    console.error(lang,theme,p.url(),errors,(await at("main").innerText()).slice(-350),e.message);
    process.exitCode=1;
  } finally {await p.context().close();}
}
(async()=>{
  const b=await chromium.launch({channel:process.env.CHANNEL||"msedge"});
  try{
    for(const lang of process.argv.slice(2).length?process.argv.slice(2):["fr","ar","en"])
      await Promise.all(["light","dark"].map(theme=>exercise(b,lang,theme)));
  }finally{await b.close()}
})();
