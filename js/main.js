import { initLoginReg, getCurrUser, renderAdminUserList, logout } from "./account.js";
import { initAreaTags, renderBrandTag, renderCigTag, renderList } from "./cigarette.js";
import { initAllSmokePage } from "./smoke.js";
import { initQuitPage } from "./quit.js";

document.addEventListener('DOMContentLoaded',function(){
    initLoginReg();

    // 返回模式选择弹窗函数
    function backToSelectModal(){
        const smokeWrap = document.getElementById("smokeWrap");
        const quitWrap = document.getElementById("quitWrap");
        const startModal = document.getElementById("startModal");
        if(smokeWrap) smokeWrap.style.display = "none";
        if(quitWrap) quitWrap.style.display = "none";
        if(startModal) startModal.style.display = "flex";
    }
    // 绑定切换模式按钮
    const switchModeBtn = document.getElementById("switchModeBtn");
    if(switchModeBtn){
        switchModeBtn.onclick = backToSelectModal;
    }

    // 登录状态判断
    const loginUser = getCurrUser();
    const isAdmin = localStorage.getItem("isAdminLogin");
    if(loginUser && isAdmin === "true"){
        document.getElementById("loginWrap").style.display = "none";
        document.getElementById("topNav").style.display = "none";
        document.getElementById("startModal").style.display = "none";
        document.getElementById("adminWrap").style.display = "block";
        renderAdminUserList();
    }else if(loginUser){
        document.getElementById("loginWrap").style.display = "none";
        document.getElementById("topNav").style.display = "flex";
    }

    // 切换抽了么
    document.getElementById("goSmoke").addEventListener("click",()=>{
        document.getElementById("startModal").style.display = "none";
        document.getElementById("smokeWrap").style.display = "flex";
        initAreaTags();
        renderBrandTag();
        renderCigTag();
        renderList();
        initAllSmokePage();
    });

    // 切换戒了么
    document.getElementById("goQuit").addEventListener("click",()=>{
        document.getElementById("startModal").style.display = "none";
        document.getElementById("quitWrap").style.display = "block";
        initQuitPage();
    });

    // 筛选折叠按钮
    document.querySelectorAll(".filter-toggle").forEach(btn=>{
        btn.onclick = ()=>{
            const c = btn.nextElementSibling;
            c.classList.toggle("open");
            const span = btn.querySelector("span:last-child");
            if(span) span.innerText = c.classList.contains("open") ? "▲" : "▼";
        }
    });

    // 香烟页面搜索功能
    const searchInput = document.getElementById("search-input");
    const searchBtn = document.getElementById("search-btn");
    if(searchBtn){
        searchBtn.onclick = ()=>renderList(searchInput?.value.trim() || "");
    }
    if(searchInput){
        searchInput.onkeyup = e=>e.key === "Enter" && renderList(searchInput.value.trim());
    }

    // 香烟详情弹窗关闭
    const closeDetailBtn = document.getElementById("close-btn");
    const detailMask = document.getElementById("modal-mask");
    if(closeDetailBtn){
        closeDetailBtn.onclick = ()=>{
            if(detailMask) detailMask.style.display = "none";
        }
    }
    if(detailMask){
        detailMask.onclick = e=>{
            if(e.target === detailMask){
                detailMask.style.display = "none";
            }
        }
    }

    // 顶部退出登录按钮绑定
    const topLogoutBtn = document.getElementById("logoutBtn");
    if (topLogoutBtn) {
        topLogoutBtn.onclick = function () {
            if (confirm("确认退出账号？")) {
                logout();
            }
        }
    }
})
// 公共函数：返回模式选择弹窗
function backToSelectModal(){
    // 隐藏两大功能页面
    document.getElementById("smokeWrap").style.display = "none";
    document.getElementById("quitWrap").style.display = "none";
    // 重新弹出选择弹窗
    document.getElementById("startModal").style.display = "flex";
}
