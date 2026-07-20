import { globalCurrUser, setUserTotalSmoke } from "./account.js";
import { renderList, initRecordSelect } from "./cigarette.js";

export let currentCalYear = new Date().getFullYear();
export let currentCalMonth = new Date().getMonth();
export function setCalYear(v) { currentCalYear = v; }
export function setCalMonth(v) { currentCalMonth = v; }

// 获取当前用户吸烟记录
export function getSmoke() {
    let s = localStorage.getItem("smokeRecord_"+globalCurrUser);
    return s ? JSON.parse(s) : [];
}
export function saveSmoke(arr) {
    localStorage.setItem("smokeRecord_"+globalCurrUser, JSON.stringify(arr));
}

// 渲染吸烟记录列表
export function renderRecordList() {
    const recBox = document.getElementById("record-list-box");
    let list = getSmoke();
    recBox.innerHTML = "";
    if(list.length === 0){
        recBox.innerHTML = "<p style='color:#999'>暂无吸烟记录</p>";
        return;
    }
    list.forEach(i=>{
        const div = document.createElement("div");
        div.className="record-item";
        div.innerHTML = `<div>日期：${i.date}</div><div>香烟：${i.cig}</div><div>数量：${i.num}根</div>`;
        recBox.appendChild(div);
    })
}

// 添加吸烟记录
export function bindAddRecordBtn() {
    const addRecBtn = document.getElementById("add-record");
    const recordCig = document.getElementById("record-cig");
    const recordNum = document.getElementById("record-num");
    addRecBtn.onclick = ()=>{
        let c = recordCig.value, n=Number(recordNum.value);
        if(!c||n<1){alert("请选择香烟并填写有效根数");return;}
        let today = new Date().toLocaleDateString();
        let arr = getSmoke();
        arr.push({date:today,cig:c,num:n});
        saveSmoke(arr);
        let total = arr.reduce((sum,item)=>sum + Number(item.num), 0);
        setUserTotalSmoke(globalCurrUser, total);
        renderRecordList();
        renderCalendar();
        recordNum.value=1;
        alert("记录保存成功，封神榜数据已更新");
    }
}

// 清空记录
export function bindClearRecordBtn() {
    const clearRec = document.getElementById("clear-record");
    clearRec.onclick = ()=>{
        if(confirm("确定清空全部吸烟记录？")){
            localStorage.removeItem("smokeRecord_"+globalCurrUser);
            setUserTotalSmoke(globalCurrUser, 0);
            renderRecordList();
            renderCalendar();
        }
    }
}

// 渲染日历
export function renderCalendar() {
    const calGrid = document.getElementById("calGrid");
    const calTitle = document.getElementById("calTitle");
    calTitle.innerText = `${currentCalYear}年${currentCalMonth+1}月`;
    calGrid.innerHTML = "";
    let first = new Date(currentCalYear,currentCalMonth,1).getDay();
    let total = new Date(currentCalYear,currentCalMonth+1,0).getDate();
    let recDate = getSmoke().map(x=>x.date);
    let todayStr = new Date().toLocaleDateString();
    for(let i=0;i<first;i++) calGrid.appendChild(document.createElement("div"));
    for(let d=1;d<=total;d++){
        let div = document.createElement("div");
        div.className="cal-day";
        div.innerText=d;
        let s = new Date(currentCalYear,currentCalMonth,d).toLocaleDateString();
        if(s===todayStr) div.classList.add("active");
        if(recDate.includes(s)) div.classList.add("has-record");
        calGrid.appendChild(div);
    }
}

// 日历切换按钮
export function bindCalBtn() {
    const prev = document.getElementById("calPrev");
    const next = document.getElementById("calNext");
    prev.onclick = ()=>{
        setCalMonth(currentCalMonth - 1);
        if(currentCalMonth < 0){
            setCalMonth(11);
            setCalYear(currentCalYear - 1);
        }
        renderCalendar();
    }
    next.onclick = ()=>{
        setCalMonth(currentCalMonth + 1);
        if(currentCalMonth > 11){
            setCalMonth(0);
            setCalYear(currentCalYear + 1);
        }
        renderCalendar();
    }
}

// 抽了么页面整体初始化
export function initAllSmokePage() {
    initRecordSelect();
    renderRecordList();
    renderCalendar();
    bindAddRecordBtn();
    bindClearRecordBtn();
    bindCalBtn();
}