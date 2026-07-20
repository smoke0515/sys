import { globalCurrUser, setUserQuitDay } from "./account.js";

let quitY = new Date().getFullYear();
let quitM = new Date().getMonth();
export function setQuitY(v) { quitY = v; }
export function setQuitM(v) { quitM = v; }

// 获取今日日期
function getToday(){ return new Date().toLocaleDateString(); }
// 获取昨天日期
function getYesterday(){
    let date = new Date();
    date.setDate(date.getDate() - 1);
    return date.toLocaleDateString();
}

// 用户专属存储Key
function getQuitStartKey(){ return "quitStartDay_" + globalCurrUser; }
function getCheckKey(){ return "quitCheck_" + globalCurrUser; }
function getTotalQuitKey(){ return "totalQuitDay_" + globalCurrUser; }
function getSerialQuitKey(){ return "serialQuitDay_" + globalCurrUser; }
function getFishKey(){ return "fishData_" + globalCurrUser; }

// 戒烟起始日期
function getQuitStartDate(){
    return localStorage.getItem(getQuitStartKey()) || "";
}
function saveQuitStartDate(val){
    localStorage.setItem(getQuitStartKey(), val);
}

// 打卡记录
function getCheckList(){
    let raw = localStorage.getItem(getCheckKey());
    return raw ? JSON.parse(raw) : [];
}
function saveCheckList(arr){
    localStorage.setItem(getCheckKey(), JSON.stringify(arr));
}

// 总戒烟天数
export function getTotalQuitDay(){
    let raw = localStorage.getItem(getTotalQuitKey());
    return raw ? Number(raw) : 0;
}
export function setTotalQuitDay(num){
    localStorage.setItem(getTotalQuitKey(), String(num));
}

// 连续戒烟天数
export function getSerialQuitDay(){
    let raw = localStorage.getItem(getSerialQuitKey());
    return raw ? Number(raw) : 0;
}
export function setSerialQuitDay(num){
    localStorage.setItem(getSerialQuitKey(), String(num));
}

// 木鱼记录
function getFishRecord(){
    let today = getToday();
    let raw = localStorage.getItem(getFishKey());
    let all = raw ? JSON.parse(raw) : {};
    return all[today] || 0;
}
function saveFishRecord(num){
    let today = getToday();
    let raw = localStorage.getItem(getFishKey());
    let all = raw ? JSON.parse(raw) : {};
    all[today] = num;
    localStorage.setItem(getFishKey(), JSON.stringify(all));
}

// 刷新双天数展示核心逻辑
export function refreshQuitDaysUI() {
    const totalDom = document.getElementById("totalQuitDayNum");
    const serialDom = document.getElementById("serialQuitDayNum");
    const tipDom = document.getElementById("quitStartTip");

    const startStr = getQuitStartDate();
    if(!startStr){
        totalDom.innerText = "0";
        serialDom.innerText = "0";
        tipDom.innerText = "请选择戒烟起始日期";
        setTotalQuitDay(0);
        setSerialQuitDay(0);
        return {total:0, serial:0};
    }

    const total = getTotalQuitDay();
    const serial = getSerialQuitDay();
    totalDom.innerText = total;
    serialDom.innerText = serial;
    tipDom.innerText = `戒烟起始：${startStr}`;
    return {total, serial};
}

// 保存戒烟起始日期
export function bindSaveQuitDate() {
    const saveBtn = document.getElementById("saveQuitDate");
    const dateInput = document.getElementById("quitStartDate");
    const saved = getQuitStartDate();
    if(saved) dateInput.value = saved;

    saveBtn.onclick = ()=>{
        let val = dateInput.value.trim();
        if(!val){
            alert("请选择戒烟起始日期！");
            return;
        }
        saveQuitStartDate(val);
        // 初始化天数
        setTotalQuitDay(0);
        setSerialQuitDay(0);
        refreshQuitDaysUI();
        renderQuitCal();
        alert("戒烟起始日期保存成功，今日打卡后开始累计天数！");
    }
}

// 打卡按钮逻辑（核心规则实现）
export function bindCheckBtn() {
    const checkBtn = document.getElementById("quitCheckinBtn");
    const tipText = document.getElementById("checkinTip");

    function updateBtnState(){
        const list = getCheckList();
        const today = getToday();
        const isChecked = list.some(item => item.date === today);
        if(isChecked){
            checkBtn.classList.add("checked");
            checkBtn.innerText = "今日已打卡";
            checkBtn.disabled = true;
            tipText.innerText = `今日打卡：${today}`;
        }else{
            checkBtn.classList.remove("checked");
            checkBtn.innerText = "打卡今日未抽";
            checkBtn.disabled = false;
            tipText.innerText = "";
        }
    }
    updateBtnState();

    checkBtn.onclick = ()=>{
        const today = getToday();
        const yesterday = getYesterday();
        const list = getCheckList();

        // 今日已打卡拦截
        if(list.some(item=>item.date === today)){
            alert("今日已经完成打卡！");
            return;
        }

        // 1. 添加今日打卡记录
        list.push({date: today});
        saveCheckList(list);

        // 2. 总天数永久+1
        const newTotal = getTotalQuitDay() + 1;
        setTotalQuitDay(newTotal);

        // 3. 判断昨天是否打卡，决定连续天数
        const hasYesterdayCheck = list.some(item => item.date === yesterday);
        let newSerial;
        if(hasYesterdayCheck){
            // 昨天打了，连续+1
            newSerial = getSerialQuitDay() + 1;
        }else{
            // 昨天没打卡，连续清零，今日重置为1
            newSerial = 1;
        }
        setSerialQuitDay(newSerial);

        // 刷新页面UI、日历、排行榜
        refreshQuitDaysUI();
        renderQuitCal();
        updateBtnState();
        alert(`打卡成功！\n总戒烟天数：${newTotal}天\n连续戒烟天数：${newSerial}天`);
    }
}

// 重置全部戒烟数据按钮
export function bindResetQuitBtn() {
    const resetBtn = document.getElementById("resetQuitBtn");
    resetBtn.onclick = ()=>{
        const confirm = window.confirm("确认重置所有戒烟数据？\n1.清空起始日期、全部打卡记录\n2.总戒烟天数、连续戒烟天数全部清零\n数据永久无法恢复！");
        if(!confirm) return;

        localStorage.removeItem(getQuitStartKey());
        localStorage.removeItem(getCheckKey());
        localStorage.removeItem(getTotalQuitKey());
        localStorage.removeItem(getSerialQuitKey());

        document.getElementById("quitStartDate").value = "";
        refreshQuitDaysUI();
        renderQuitCal();
        bindCheckBtn();
        alert("重置完成，所有戒烟数据已清空！");
    }
}

// 戒烟日历渲染
export function renderQuitCal(){
    const grid = document.getElementById("quitCalGrid");
    const titleDom = document.getElementById("quitCalTitle");
    titleDom.innerText = `${quitY}年${quitM+1}月`;
    grid.innerHTML = "";

    const firstDay = new Date(quitY, quitM, 1).getDay();
    const totalDays = new Date(quitY, quitM+1, 0).getDate();
    const startStr = getQuitStartDate();
    const startDate = startStr ? new Date(startStr) : null;
    const checkDateList = getCheckList().map(item=>item.date);
    const now = new Date();

    // 前置空白格子
    for(let i=0; i<firstDay; i++) grid.appendChild(document.createElement("div"));
    // 日期格子
    for(let d=1; d<=totalDays; d++){
        const div = document.createElement("div");
        div.className = "cal-day";
        div.innerText = d;
        const dayObj = new Date(quitY, quitM, d);
        const dayStr = dayObj.toLocaleDateString();
        // 打卡日期标绿
        if(startDate && dayObj >= startDate && dayObj <= now && checkDateList.includes(dayStr)){
            div.classList.add("success");
        }
        grid.appendChild(div);
    }
}

// 日历切换按钮
export function bindQuitCalBtn(){
    const prev = document.getElementById("quitCalPrev");
    const next = document.getElementById("quitCalNext");
    prev.onclick = ()=>{
        setQuitM(quitM - 1);
        if(quitM < 0){
            setQuitM(11);
            setQuitY(quitY - 1);
        }
        renderQuitCal();
    }
    next.onclick = ()=>{
        setQuitM(quitM + 1);
        if(quitM > 11){
            setQuitM(0);
            setQuitY(quitY + 1);
        }
        renderQuitCal();
    }
}

// 电子木鱼
export function initFish(){
    const btn = document.getElementById("fishBtn");
    const countDom = document.getElementById("fishCount");
    const tipDom = document.getElementById("fishPopup");
    countDom.innerText = getFishRecord();

    btn.onclick = ()=>{
        const num = getFishRecord() + 1;
        saveFishRecord(num);
        countDom.innerText = num;
        tipDom.classList.add("show");
        setTimeout(()=>tipDom.classList.remove("show"), 300);
    }
}

// 戒了么页面初始化总入口
export function initQuitPage(){
    bindSaveQuitDate();
    bindCheckBtn();
    bindResetQuitBtn();
    bindQuitCalBtn();
    renderQuitCal();
    initFish();
    refreshQuitDaysUI(); // 打开页面自动刷新双天数
}