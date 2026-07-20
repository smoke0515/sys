// 香烟数据库
const cigaretteData = [
    {area:"云南",brand:"云烟",name:"云烟（软珍品）",price:"23元/包，210元/条",tar:"焦油量：10mg",gas:"烟气烟碱量：1.0mg",co:"一氧化碳：10mg",origin:"云南中烟工业有限责任公司",desc:"云烟经典软珍品，滇系清香代表，大众热销中端口粮。"},
    {area:"云南",brand:"玉溪",name:"玉溪（软）",price:"23元/包，210元/条",tar:"焦油量：10mg",gas:"烟气烟碱量：1.0mg",co:"一氧化碳：10mg",origin:"云南中烟工业有限责任公司",desc:"经典软玉溪，滇烟清香，回甘干净，全国通用中端口粮。"},
    {area:"云南",brand:"红塔山",name:"红塔山（经典1956软）",price:"7.5元/包，68元/条",tar:"焦油量：11mg",gas:"烟气烟碱量：1.1mg",co:"一氧化碳：12mg",origin:"云南中烟工业有限责任公司",desc:"平价国民口粮，性价比极高，老烟民常备款。"},
    {area:"上海",brand:"中华",name:"软中华",price:"70元/包，650元/条",tar:"焦油量：11mg",gas:"烟气烟碱量：1.0mg",co:"一氧化碳：11mg",origin:"上海烟草集团有限责任公司",desc:"中华经典软包，国内高端流通香烟，商务送礼热门款。"},
    {area:"湖南",brand:"芙蓉王",name:"芙蓉王（硬黄）",price:"25元/包，230元/条",tar:"焦油量：10mg",gas:"烟气烟碱量：1.0mg",co:"一氧化碳：10mg",origin:"湖南中烟工业有限责任公司",desc:"经典黄芙蓉王，性价比中端烟，受众极广。"},
    {area:"欧美",brand:"万宝路",name:"万宝路（红标原味）",price:"22元/包",tar:"焦油量：12mg",gas:"烟气烟碱量：1.1mg",co:"一氧化碳：13mg",origin:"美国菲莫国际",desc:"全球销量最高美式混合型香烟。"},
    {area:"日韩",brand:"爱喜",name:"爱喜（薄荷细支）",price:"19元/包",tar:"焦油量：6mg",gas:"烟气烟碱量：0.6mg",co:"一氧化碳：7mg",origin:"韩国KT&G",desc:"韩国细支烟代表，薄荷清凉。"}
];
// 地区列表
const areaList = ["全部","湖南","河北","山西","辽宁","吉林","江苏","浙江","安徽","福建","江西","山东","河南","湖北","广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾","北京","天津","上海","重庆","宁夏","广西","西藏","新疆","内蒙古","黑龙江","欧美","日韩"];

// 全局筛选变量
export let selectArea = "全部", selectBrand = "全部品牌", selectCig = "全部烟款";
export function setSelectArea(v) { selectArea = v; }
export function setSelectBrand(v) { selectBrand = v; }
export function setSelectCig(v) { selectCig = v; }

// 渲染地区标签
export function initAreaTags() {
    const wrap = document.getElementById("areaTagList");
    wrap.innerHTML = "";
    areaList.forEach(a=>{
        const tag = document.createElement("div");
        tag.className = "area-tag" + (a === selectArea ? " active" : "");
        tag.dataset.area = a;
        tag.innerText = a;
        tag.onclick = ()=>{
            document.querySelectorAll(".area-tag").forEach(t=>t.classList.remove("active"));
            tag.classList.add("active");
            setSelectArea(a);
            setSelectBrand("全部品牌");
            setSelectCig("全部烟款");
            renderBrandTag();
            renderCigTag();
            renderList(document.getElementById("search-input").value.trim());
            document.querySelector('[data-type="area"] span:first-child').innerText = `地区筛选（当前：${a}）`;
        }
        wrap.appendChild(tag);
    })
}

// 渲染品牌标签
export function renderBrandTag() {
    const box = document.querySelector("#brand-filter .filter-bar");
    box.innerHTML = `<div class="filter-tag active" data-brand="全部品牌">全部品牌</div>`;
    let arr = selectArea === "全部" ? cigaretteData : cigaretteData.filter(i=>i.area === selectArea);
    let brands = [...new Set(arr.map(i=>i.brand))];
    brands.forEach(b=>{
        const t = document.createElement("div");
        t.className = "filter-tag";
        t.dataset.brand = b;
        t.innerText = b;
        t.onclick = ()=>{
            document.querySelectorAll("#brand-filter .filter-tag").forEach(x=>x.classList.remove("active"));
            t.classList.add("active");
            setSelectBrand(b);
            setSelectCig("全部烟款");
            renderCigTag();
            renderList(document.getElementById("search-input").value.trim());
            document.querySelector('[data-type="brand"] span:first-child').innerText = `品牌筛选（当前：${b}）`;
        }
        box.appendChild(t);
    })
    document.querySelector('[data-type="brand"] span:first-child').innerText = "品牌筛选（当前：全部品牌）";
}

// 渲染烟款标签
export function renderCigTag() {
    const box = document.querySelector("#cig-filter .filter-bar");
    box.innerHTML = `<div class="filter-tag active" data-cig="全部烟款">全部烟款</div>`;
    let a = selectArea === "全部" ? cigaretteData : cigaretteData.filter(i=>i.area === selectArea);
    let b = selectBrand === "全部品牌" ? a : a.filter(i=>i.brand === selectBrand);
    b.forEach(item=>{
        const t = document.createElement("div");
        t.className = "filter-tag";
        t.dataset.cig = item.name;
        t.innerText = item.name;
        t.onclick = ()=>{
            document.querySelectorAll("#cig-filter .filter-tag").forEach(x=>x.classList.remove("active"));
            t.classList.add("active");
            setSelectCig(item.name);
            renderList(document.getElementById("search-input").value.trim());
            document.querySelector('[data-type="cig"] span:first-child').innerText = `烟款筛选（当前：${item.name}）`;
        }
        box.appendChild(t);
    })
    document.querySelector('[data-type="cig"] span:first-child').innerText = "烟款筛选（当前：全部烟款）";
}

// 渲染香烟列表
export function renderList(key="") {
    const container = document.getElementById("list-container");
    let list = [...cigaretteData];
    if(selectArea !== "全部") list = list.filter(i=>i.area === selectArea);
    if(selectBrand !== "全部品牌") list = list.filter(i=>i.brand === selectBrand);
    if(selectCig !== "全部烟款") list = list.filter(i=>i.name === selectCig);
    if(key){
        let kw = key.toLowerCase();
        list = list.filter(x=>x.name.toLowerCase().includes(kw)||x.brand.toLowerCase().includes(kw)||x.area.toLowerCase().includes(kw));
    }
    container.innerHTML = "";
    if(list.length === 0){
        container.innerHTML = "<div class='empty-tip'>未查询到匹配香烟</div>";
        return;
    }
    list.forEach(item=>{
        const card = document.createElement("div");
        card.className = "cig-card";
        card.innerHTML = `<div class="card-img">暂无产品图片</div><div class="card-info"><div class="card-name">${item.name}</div><div class="card-brand">品牌：${item.brand}</div><div class="card-area">地区：${item.area}</div><div class="card-data">${item.tar}<br>${item.gas}<br>${item.co}</div><div class="card-price">售价：${item.price}</div></div>`;
        card.onclick = ()=>openDetail(item);
        container.appendChild(card);
    })
}

// 打开香烟详情弹窗
export function openDetail(d) {
    const mask = document.getElementById("modal-mask");
    document.getElementById("modal-title").innerText = `${d.area} ${d.brand} ${d.name}`;
    document.getElementById("modal-content").innerHTML = `<p><strong>产地：</strong>${d.origin}</p><p><strong>价格：</strong>${d.price}</p><p>${d.tar}</p><p>${d.gas}</p><p>${d.co}</p><p style="margin-top:12px"><strong>简介：</strong>${d.desc}</p>`;
    mask.style.display = "flex";
}

// 填充下拉选择框
export function initRecordSelect() {
    const recordCig = document.getElementById("record-cig");
    recordCig.innerHTML = `<option value="">选择香烟</option>`;
    cigaretteData.forEach(i=>{
        const opt = document.createElement("option");
        opt.value = i.name;
        opt.innerText = `${i.area} ${i.brand} ${i.name}`;
        recordCig.appendChild(opt);
    })
}