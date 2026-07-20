// 全局当前登录用户
export let globalCurrUser = "";

// 称号计算：type=smoke 封神榜(烟系)，type=quit 自律榜(斗系)
export function getRankTitle(idx, type) {
    const num = idx + 1;
    if(type === "smoke"){
        if(num === 1) return "烟帝";
        if(num >=2 && num <=3) return "烟圣";
        if(num >=4 && num <=5) return "烟尊";
        if(num >=6 && num <=10) return "烟宗";
        if(num >=11 && num <=20) return "烟皇";
        if(num >=21 && num <=40) return "烟灵";
        if(num >=41 && num <=70) return "烟师";
        if(num >=71 && num <=100) return "烟者";
        return "凡人";
    }else{
        if(num === 1) return "斗帝";
        if(num >=2 && num <=3) return "斗圣";
        if(num >=4 && num <=5) return "斗尊";
        if(num >=6 && num <=10) return "斗宗";
        if(num >=11 && num <=20) return "斗皇";
        if(num >=21 && num <=40) return "斗灵";
        if(num >=41 && num <=70) return "斗师";
        if(num >=71 && num <=100) return "斗者";
        return "凡人";
    }
}

// 账号存储
export function getAllAccount() {
    let s = localStorage.getItem("userAccount");
    return s ? JSON.parse(s) : [];
}
export function saveAccount(list) {
    localStorage.setItem("userAccount", JSON.stringify(list));
}

// 当前登录用户操作
export function setCurrUser(name) {
    globalCurrUser = name;
    localStorage.setItem("currentLoginUser", name);
    const nameDom = document.getElementById("currUserName");
    if(nameDom) nameDom.innerText = name;
}
export function getCurrUser() {
    let u = localStorage.getItem("currentLoginUser");
    globalCurrUser = u || "";
    return globalCurrUser;
}
export function logout() {
    // 1. 删除本地存储的登录标识、管理员标识
    localStorage.removeItem("currentLoginUser");
    localStorage.removeItem("isAdminLogin");
    globalCurrUser = "";

    // 2. 批量隐藏所有页面、弹窗、导航栏
    const hidePageIds = ["adminWrap", "smokeWrap", "quitWrap", "startModal", "topNav"];
    hidePageIds.forEach(function(id) {
        const dom = document.getElementById(id);
        if (dom) dom.style.display = "none";
    })

    // 3. 显示登录弹窗
    const loginBox = document.getElementById("loginWrap");
    if (loginBox) loginBox.style.display = "flex";

    // 4. 强制刷新页面，重置全部页面状态
    location.reload();
}

// 用户吸烟总根数
export function getUserTotalSmoke(username) {
    let raw = localStorage.getItem("userSmokeTotal");
    let all = raw ? JSON.parse(raw) : {};
    return all[username] || 0;
}
export function setUserTotalSmoke(username, num) {
    let raw = localStorage.getItem("userSmokeTotal");
    let all = raw ? JSON.parse(raw) : {};
    all[username] = num;
    localStorage.setItem("userSmokeTotal", JSON.stringify(all));
}

// 用户戒烟连续天数
export function getUserQuitDay(username) {
    let raw = localStorage.getItem("userQuitDay");
    let all = raw ? JSON.parse(raw) : {};
    return all[username] || 0;
}
export function setUserQuitDay(username, num) {
    let raw = localStorage.getItem("userQuitDay");
    let all = raw ? JSON.parse(raw) : {};
    all[username] = num;
    localStorage.setItem("userQuitDay", JSON.stringify(all));
}

// 渲染排行榜
export function renderRank(type) {
    const wrap = document.getElementById("rankContent");
    if(!wrap) return;
    let html = "";
    if(type === "smoke") {
        html += "<h3 style='text-align:center;margin-bottom:12px'>封神榜 · 按累计吸烟根数排名</h3>";
        let data = [];
        const allUser = getAllAccount().map(item=>item.username);
        allUser.forEach(name=>{
            let val = getUserTotalSmoke(name);
            data.push({name: name, val: val})
        })
        data = data.filter(item => item.val > 0);
        data = data.sort((a,b)=>b.val - a.val);
        data.forEach((item,idx)=>{
            const title = getRankTitle(idx, "smoke");
            html += `
                <div class="rank-item">
                    <div class="rank-num">${idx+1}</div>
                    <div class="rank-name">
                        <span class="rank-title">${title}</span>${item.name}
                    </div>
                    <div class="rank-data">累计${item.val}根</div>
                </div>`
        })
        if(data.length === 0) html += "<p style='text-align:center;color:#999'>暂无吸烟记录，保存记录后上榜</p>";
    } else {
        html += "<h3 style='text-align:center;margin-bottom:12px'>自律榜 · 按连续戒烟天数排名</h3>";
        let data = [];
        const allUser = getAllAccount().map(item=>item.username);
        allUser.forEach(name=>{
            let serialKey = "serialQuitDay_" + name;
            let serialVal = Number(localStorage.getItem(serialKey)) || 0;
            data.push({name: name, val: serialVal})
        })
        data = data.filter(item => item.val > 0);
        data = data.sort((a,b)=>b.val - a.val);
        data.forEach((item,idx)=>{
            const title = getRankTitle(idx, "quit");
            html += `
                <div class="rank-item">
                    <div class="rank-num">${idx+1}</div>
                    <div class="rank-name">
                        <span class="rank-title">${title}</span>${item.name}
                    </div>
                    <div class="rank-data">连续戒烟${item.val}天</div>
                </div>`
        })
        if(data.length === 0) html += "<p style='text-align:center;color:#999'>暂无有效打卡记录，设置日期并打卡后上榜</p>";
    }
    wrap.innerHTML = html;
}

// ========== 管理员全套函数（增加空DOM判断，不会阻断JS） ==========
export function renderAdminUserList(){
    const listBox = document.getElementById("adminUserList");
    const selectBox = document.getElementById("adminSelectUser");
    if(!listBox || !selectBox) return;
    listBox.innerHTML = "";
    selectBox.innerHTML = `<option value="">请选择用户</option>`;
    const allUsers = getAllAccount();
    const normalUserList = allUsers.filter(item => item.username !== "admin");
    if(normalUserList.length === 0){
        listBox.innerHTML = "<p style='color:#999;padding:20px;text-align:center'>暂无普通注册用户，请先注册普通账号</p>";
        return;
    }
    normalUserList.forEach(user=>{
        const userItem = document.createElement("div");
        userItem.style.padding = "10px 0";
        userItem.style.borderBottom = "1px solid #eee";
        userItem.innerHTML = `注册用户名：${user.username}`;
        listBox.appendChild(userItem);
        const option = document.createElement("option");
        option.value = user.username;
        option.innerText = user.username;
        selectBox.appendChild(option);
    })
}

export function adminLogout(){
    localStorage.removeItem("currentLoginUser");
    localStorage.removeItem("isAdminLogin");
    globalCurrUser = "";
    const adminWrap = document.getElementById("adminWrap");
    const smokeWrap = document.getElementById("smokeWrap");
    const quitWrap = document.getElementById("quitWrap");
    const startModal = document.getElementById("startModal");
    const loginWrap = document.getElementById("loginWrap");
    if(adminWrap) adminWrap.style.display = "none";
    if(smokeWrap) smokeWrap.style.display = "none";
    if(quitWrap) quitWrap.style.display = "none";
    if(startModal) startModal.style.display = "none";
    if(loginWrap) loginWrap.style.display = "flex";
}

export function bindAdminBtn(){
    // 所有按钮增加?.空判断，找不到DOM不会报错崩溃
    const backBtn = document.getElementById("adminBackBtn");
    const logoutBtn = document.getElementById("adminLogoutBtn");
    const clearSmokeBtn = document.getElementById("clearUserSmokeData");
    const clearQuitBtn = document.getElementById("clearUserQuitData");
    const delUserBtn = document.getElementById("deleteUserAccount");
    const resetSmokeRankBtn = document.getElementById("resetAllSmokeRank");
    const resetQuitRankBtn = document.getElementById("resetAllQuitRank");

    if(backBtn) backBtn.onclick = adminLogout;
    if(logoutBtn) logoutBtn.onclick = ()=>{
        if(confirm("确认退出管理员后台？")) adminLogout();
    };
    if(clearSmokeBtn) clearSmokeBtn.onclick = ()=>{
        const target = document.getElementById("adminSelectUser")?.value;
        if(!target) return alert("请先选择用户！");
        if(!confirm(`确认清空【${target}】全部吸烟数据？不可恢复！`)) return;
        localStorage.removeItem("smokeRecord_"+target);
        let raw = localStorage.getItem("userSmokeTotal");
        let obj = raw ? JSON.parse(raw) : {};
        delete obj[target];
        localStorage.setItem("userSmokeTotal", JSON.stringify(obj));
        alert("吸烟数据清空完成");
    };
    if(clearQuitBtn) clearQuitBtn.onclick = ()=>{
        const target = document.getElementById("adminSelectUser")?.value;
        if(!target) return alert("请先选择用户！");
        if(!confirm(`确认清空【${target}】全部戒烟数据？不可恢复！`)) return;
        localStorage.removeItem("quitStartDay_"+target);
        localStorage.removeItem("quitCheck_"+target);
        localStorage.removeItem("totalQuitDay_"+target);
        localStorage.removeItem("serialQuitDay_"+target);
        let raw = localStorage.getItem("userQuitDay");
        let obj = raw ? JSON.parse(raw) : {};
        delete obj[target];
        localStorage.setItem("userQuitDay", JSON.stringify(obj));
        alert("戒烟数据清空完成");
    };
    if(delUserBtn) delUserBtn.onclick = ()=>{
        const target = document.getElementById("adminSelectUser")?.value;
        if(!target) return alert("请先选择用户！");
        if(!confirm(`警告：永久删除账号【${target}】，所有数据清除！`)) return;
        let list = getAllAccount().filter(u=>u.username !== target);
        saveAccount(list);
        localStorage.removeItem("smokeRecord_"+target);
        localStorage.removeItem("quitStartDay_"+target);
        localStorage.removeItem("quitCheck_"+target);
        localStorage.removeItem("totalQuitDay_"+target);
        localStorage.removeItem("serialQuitDay_"+target);
        let smokeRaw = localStorage.getItem("userSmokeTotal");
        let smokeObj = smokeRaw ? JSON.parse(smokeRaw) : {};
        delete smokeObj[target];
        localStorage.setItem("userSmokeTotal", JSON.stringify(smokeObj));
        let quitRaw = localStorage.getItem("userQuitDay");
        let quitObj = quitRaw ? JSON.parse(quitRaw) : {};
        delete quitObj[target];
        localStorage.setItem("userQuitDay", JSON.stringify(quitObj));
        renderAdminUserList();
        alert("账号永久删除完成");
    };
    if(resetSmokeRankBtn) resetSmokeRankBtn.onclick = ()=>{
        if(!confirm("确认重置全部用户封神榜数据？")) return;
        localStorage.removeItem("userSmokeTotal");
        alert("全局吸烟排行榜已重置");
    };
    if(resetQuitRankBtn) resetQuitRankBtn.onclick = ()=>{
        if(!confirm("确认重置全部用户自律榜数据？")) return;
        localStorage.removeItem("userQuitDay");
        alert("全局戒烟排行榜已重置");
    };
}

// 初始化登录注册事件（优先绑定登录/注册，最后再绑定管理员，避免报错阻断登录逻辑）
export function initLoginReg() {
    // 1. 先绑定登录注册、切换标签、排行榜基础功能（优先级最高，不会被管理员代码阻断）
    const tabBtns = document.querySelectorAll(".tab-btn");
    tabBtns.forEach(btn=>{
        btn.onclick = ()=>{
            tabBtns.forEach(b=>b.classList.remove("active"));
            btn.classList.add("active");
            const t = btn.dataset.tab;
            const loginForm = document.getElementById("loginForm");
            const regForm = document.getElementById("regForm");
            if(loginForm) loginForm.className = t==="login" ? "login-form form-show" : "login-form";
            if(regForm) regForm.className = t==="reg" ? "reg-form form-show" : "reg-form";
        }
    })

    // 登录按钮（核心，最先绑定）
    const loginSubmitBtn = document.getElementById("loginSubmit");
    if(loginSubmitBtn){
        loginSubmitBtn.onclick = ()=>{
            const uInput = document.getElementById("loginUser");
            const pInput = document.getElementById("loginPwd");
            if(!uInput || !pInput) return;
            const u = uInput.value.trim();
            const p = pInput.value;
            if(!u || !p) return alert("用户名和密码不能为空");
            // 管理员登录分支
            if(u === "admin" && p === "admin"){
                localStorage.setItem("isAdminLogin", "true");
                localStorage.setItem("currentLoginUser", "admin");
                globalCurrUser = "admin";
                const loginWrap = document.getElementById("loginWrap");
                const topNav = document.getElementById("topNav");
                const startModal = document.getElementById("startModal");
                const adminWrap = document.getElementById("adminWrap");
                if(loginWrap) loginWrap.style.display = "none";
                if(topNav) topNav.style.display = "none";
                if(startModal) startModal.style.display = "none";
                if(adminWrap) adminWrap.style.display = "block";
                renderAdminUserList();
                return;
            }
            // 普通用户登录
            const accList = getAllAccount();
            const target = accList.find(x=>x.username === u && x.pwd === p);
            if(!target) return alert("账号不存在或密码错误");
            localStorage.removeItem("isAdminLogin");
            setCurrUser(u);
            const loginWrap = document.getElementById("loginWrap");
            const topNav = document.getElementById("topNav");
            const startModal = document.getElementById("startModal");
            if(loginWrap) loginWrap.style.display = "none";
            if(topNav) topNav.style.display = "flex";
            if(startModal) startModal.style.display = "flex";
        }
    }

    // 注册按钮（核心，次优先绑定）
    const regSubmitBtn = document.getElementById("regSubmit");
    if(regSubmitBtn){
        regSubmitBtn.onclick = ()=>{
            const uInput = document.getElementById("regUser");
            const p1Input = document.getElementById("regPwd");
            const p2Input = document.getElementById("regPwd2");
            if(!uInput || !p1Input || !p2Input) return;
            const u = uInput.value.trim();
            const p1 = p1Input.value;
            const p2 = p2Input.value;
            if(u === "admin") return alert("禁止注册管理员账号 admin！");
            if(u.length <2 || u.length>10) return alert("用户名2~10字符");
            if(/^\s+$/.test(u)) return alert("用户名不能全空格");
            if(p1.length <6 || p1.length>20) return alert("密码6~20位");
            if(p1 !== p2) return alert("两次密码不一致");
            const accList = getAllAccount();
            if(accList.find(x=>x.username === u)) return alert("用户名已注册");
            accList.push({username:u, pwd:p1});
            saveAccount(accList);
            alert("注册成功，请登录");
            const loginTab = document.querySelector('.tab-btn[data-tab="login"]');
            if(loginTab) loginTab.click();
            const loginUserInput = document.getElementById("loginUser");
            if(loginUserInput) loginUserInput.value = u;
        }
    }

    // 排行榜弹窗
    const openRankBtn = document.getElementById("openRankBtn");
    if(openRankBtn){
        openRankBtn.onclick = ()=>{
            const rankMask = document.getElementById("rankMask");
            if(rankMask) rankMask.style.display = "flex";
            renderRank("smoke");
        }
    }
    const rankCloseBtn = document.getElementById("rankClose");
    if(rankCloseBtn){
        rankCloseBtn.onclick = ()=>{
            const rankMask = document.getElementById("rankMask");
            if(rankMask) rankMask.style.display = "none";
        }
    }
    const rankTabList = document.querySelectorAll(".rank-tab");
    rankTabList.forEach(tab=>{
        tab.onclick = ()=>{
            rankTabList.forEach(t=>t.classList.remove("active"));
            tab.classList.add("active");
            renderRank(tab.dataset.rank);
        }
    })

    // 最后执行管理员按钮绑定（放在登录注册逻辑之后，就算管理员代码报错，登录注册已经绑定完成）
    bindAdminBtn();
}