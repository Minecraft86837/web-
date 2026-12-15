// ===== 青年诗词网 交互脚本（main.js） =====
// 说明：本脚本被多个页面共用。每个功能模块都先判断页面里有没有对应元素，
// 有就启用、没有就跳过，这样子页面引用同一个脚本也不会报错。

// 1. 诗词数据（数组 + 对象）
const poems = [
    { title: "黄鹤楼", author: "崔颢", dynasty: "唐", content: "昔人已乘黄鹤去，此地空余黄鹤楼。黄鹤一去不复返，白云千载空悠悠。晴川历历汉阳树，芳草萋萋鹦鹉洲。日暮乡关何处是？烟波江上使人愁。", page: "tangshi.html" },
    { title: "静夜思", author: "李白", dynasty: "唐", content: "床前明月光，疑是地上霜。举头望明月，低头思故乡。", page: "tangshi.html" },
    { title: "春晓", author: "孟浩然", dynasty: "唐", content: "春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。", page: "tangshi.html" },
    { title: "望庐山瀑布", author: "李白", dynasty: "唐", content: "日照香炉生紫烟，遥看瀑布挂前川。飞流直下三千尺，疑是银河落九天。", page: "tangshi.html" },
    { title: "登鹳雀楼", author: "王之涣", dynasty: "唐", content: "白日依山尽，黄河入海流。欲穷千里目，更上一层楼。", page: "tangshi.html" },
    { title: "悯农", author: "李绅", dynasty: "唐", content: "锄禾日当午，汗滴禾下土。谁知盘中餐，粒粒皆辛苦。", page: "tangshi.html" },
    { title: "将进酒", author: "李白", dynasty: "唐", content: "人生得意须尽欢，莫使金樽空对月。", page: "tangshi.html" },
    { title: "山居秋暝", author: "王维", dynasty: "唐", content: "明月松间照，清泉石上流。", page: "tangshi.html" },
    { title: "水调歌头·明月几时有", author: "苏轼", dynasty: "宋", content: "明月几时有？把酒问青天。但愿人长久，千里共婵娟。", page: "songci.html" },
    { title: "破阵子·为陈同甫赋壮词以寄之", author: "辛弃疾", dynasty: "宋", content: "醉里挑灯看剑，梦回吹角连营。", page: "songci.html" },
    { title: "声声慢·寻寻觅觅", author: "李清照", dynasty: "宋", content: "寻寻觅觅，冷冷清清，凄凄惨惨戚戚。", page: "songci.html" },
    { title: "雨霖铃·寒蝉凄切", author: "柳永", dynasty: "宋", content: "寒蝉凄切，对长亭晚，骤雨初歇。", page: "songci.html" },
    { title: "天净沙·秋思", author: "马致远", dynasty: "元", content: "枯藤老树昏鸦，小桥流水人家，古道西风瘦马。夕阳西下，断肠人在天涯。", page: "yuanqu.html" },
    { title: "山坡羊·潼关怀古", author: "张养浩", dynasty: "元", content: "峰峦如聚，波涛如怒，山河表里潼关路。", page: "yuanqu.html" },
    { title: "天净沙·秋", author: "白朴", dynasty: "元", content: "孤村落日残霞，轻烟老树寒鸦，一点飞鸿影下。", page: "yuanqu.html" },
    { title: "四块玉·闲适", author: "关汉卿", dynasty: "元", content: "适意行，安心坐，渴时饮饥时餐醉时歌。", page: "yuanqu.html" }
];

// 2. 本地保存辅助函数（点赞、收藏、评论）
function load(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        return fallback;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        // 浏览器禁用本地存储时，不影响页面运行
    }
}

// 3. 表单校验提示：输入框标红 + 旁边冒出"⚠ 请填写此字段"
// 输入框用 .invalid 变红框，紧跟其后插入一条红色小字提示。

// 显示某个字段的错误提示
function showFieldError(input, text) {
    if (!input) {
        return;
    }
    input.classList.add("invalid");

    let tip = input.nextElementSibling;
    if (!tip || !tip.classList || !tip.classList.contains("field-error")) {
        tip = document.createElement("span");
        tip.className = "field-error";
        input.insertAdjacentElement("afterend", tip);
    }
    tip.textContent = "⚠ " + (text || "请填写此字段");
}

// 清除某个字段的错误提示
function hideFieldError(input) {
    if (!input) {
        return;
    }
    input.classList.remove("invalid");

    const tip = input.nextElementSibling;
    if (tip && tip.classList && tip.classList.contains("field-error")) {
        tip.remove();
    }
}

// 给一个必填输入框绑定"失焦检查、输入后自动消除"的行为
function bindRequiredCheck(input) {
    if (!input) {
        return;
    }

    input.addEventListener("blur", function () {
        if (input.value.trim() === "") {
            showFieldError(input);
        } else {
            hideFieldError(input);
        }
    });

    input.addEventListener("input", function () {
        if (input.value.trim() !== "") {
            hideFieldError(input);
        }
    });
}

// 3. 点赞 / 收藏（只在有对应按钮的页面启用）
const likeButton = document.getElementById("like-button");
const collectButton = document.getElementById("collect-button");

if (likeButton) {
    let liked = load("poemLiked", false);
    let likeCount = load("poemLikeCount", 0);

    // 根据点赞状态刷新按钮
    function renderLike() {
        likeButton.classList.toggle("on", liked);
        const label = liked ? "已点赞" : "点赞";
        likeButton.textContent = likeCount > 0 ? label + "（" + likeCount + "）" : label;
    }

    likeButton.addEventListener("click", function () {
        if (liked) {
            likeCount -= 1;
            liked = false;
        } else {
            likeCount += 1;
            liked = true;
        }
        save("poemLiked", liked);
        save("poemLikeCount", likeCount);
        renderLike();
    });

    renderLike();
}

if (collectButton) {
    let collected = load("poemCollected", false);

    // 根据收藏状态刷新按钮
    function renderCollect() {
        collectButton.textContent = collected ? "已收藏" : "收藏";
        collectButton.classList.toggle("on", collected);
    }

    collectButton.addEventListener("click", function () {
        collected = !collected;
        save("poemCollected", collected);
        renderCollect();
    });

    renderCollect();
}

// 4. 转发：复制当前页面地址到剪贴板（有转发按钮时才启用）
const shareButton = document.getElementById("share-button");
const shareResult = document.getElementById("share-result");

if (shareButton && shareResult) {
    // 显示一条提示，过一会儿自动消失
    function showShareMessage(text) {
        shareResult.textContent = text;
        window.setTimeout(function () {
            if (shareResult.textContent === text) {
                shareResult.textContent = "";
            }
        }, 2500);
    }

    shareButton.addEventListener("click", function () {
        const url = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () {
                showShareMessage("链接已复制，可以分享给朋友了");
            }, function () {
                showShareMessage("当前浏览器不允许自动复制，请手动复制地址栏链接");
            });
        } else {
            showShareMessage("当前浏览器不支持自动复制，请手动复制地址栏链接");
        }
    });
}

// 5. 搜索：读取输入框，在诗词数组里查找（只在有搜索框的页面启用）
const searchInput = document.getElementById("site-search");

if (searchInput) {
    const searchForm = searchInput.closest("form");

    // 搜索结果显示区，插在搜索表单后面
    const searchResultBox = document.createElement("div");
    searchResultBox.id = "search-result";
    searchForm.appendChild(searchResultBox);

    // 按关键词过滤诗词数组
    function searchPoems(keyword) {
        const query = keyword.trim().toLowerCase();
        if (query === "") {
            return [];
        }
        return poems.filter(function (poem) {
            return String(poem.title).toLowerCase().indexOf(query) !== -1 ||
                String(poem.author).toLowerCase().indexOf(query) !== -1 ||
                String(poem.content).toLowerCase().indexOf(query) !== -1;
        });
    }

    // 把搜索结果渲染成卡片
    function renderSearchResult(list, keyword) {
        searchResultBox.innerHTML = "";

        if (keyword.trim() === "") {
            searchResultBox.textContent = "请输入诗名、作者或诗句。";
            return;
        }

        if (list.length === 0) {
            searchResultBox.textContent = "没有找到与“" + keyword + "”相关的诗词。";
            return;
        }

        const title = document.createElement("p");
        title.textContent = "找到 " + list.length + " 首相关诗词：";
        searchResultBox.appendChild(title);

        list.forEach(function (poem) {
            const item = document.createElement("div");
            item.className = "comment-item";

            const name = document.createElement("strong");
            name.textContent = "《" + poem.title + "》";
            item.appendChild(name);

            const info = document.createElement("span");
            info.textContent = " " + poem.author + "（" + poem.dynasty + "）";
            item.appendChild(info);

            const line = document.createElement("p");
            line.textContent = poem.content;
            item.appendChild(line);

            const link = document.createElement("a");
            link.href = poem.page;
            link.target = "_blank";
            link.textContent = "去看看";
            item.appendChild(link);

            searchResultBox.appendChild(item);
        });
    }

    searchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const keyword = searchInput.value;
        renderSearchResult(searchPoems(keyword), keyword);
    });

    searchInput.addEventListener("input", function () {
        if (searchInput.value.trim() === "") {
            renderSearchResult([], searchInput.value);
        }
    });
}

// 6. 评论区：读取昵称和内容，新增评论并保存（每个页面评论各自独立）
const commentForm = document.getElementById("comment-form");
const commentList = document.getElementById("comment-list");

if (commentForm && commentList) {
    const nameInput = document.getElementById("comment-name");
    const contentInput = document.getElementById("comment-content");
    const commentMessage = document.getElementById("comment-message");

    // 用页面文件名做 key，首页、唐诗页各自的评论互不干扰
    const commentKey = "comments:" + (location.pathname.split("/").pop() || "index.html");

    const defaultComments = [
        { name: "诗词爱好者", content: "这些诗词很有意境！" },
        { name: "文学青年", content: "读完之后很有感触。" }
    ];

    let comments = load(commentKey, null);
    if (!comments || !Array.isArray(comments)) {
        comments = defaultComments.slice();
    }

    // 把评论数组渲染到列表
    function renderComments() {
        commentList.innerHTML = "";

        if (comments.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "还没有评论，来写第一条吧。";
            commentList.appendChild(empty);
            return;
        }

        comments.forEach(function (comment) {
            const item = document.createElement("div");
            item.className = "comment-item";

            const name = document.createElement("strong");
            name.textContent = comment.name + "：";
            item.appendChild(name);

            const content = document.createElement("p");
            content.textContent = comment.content;
            item.appendChild(content);

            if (comment.time) {
                const time = document.createElement("time");
                time.textContent = comment.time;
                item.appendChild(time);
            }

            commentList.appendChild(item);
        });
    }

    // 生成"年-月-日 时:分"格式的时间文本
    function nowText() {
        const now = new Date();
        return now.getFullYear() + "-" +
            String(now.getMonth() + 1).padStart(2, "0") + "-" +
            String(now.getDate()).padStart(2, "0") + " " +
            String(now.getHours()).padStart(2, "0") + ":" +
            String(now.getMinutes()).padStart(2, "0");
    }

    // 昵称和内容都是必填，失焦就给提示
    bindRequiredCheck(nameInput);
    bindRequiredCheck(contentInput);

    commentForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = nameInput.value.trim();
        const content = contentInput.value.trim();

        if (name === "") {
            showFieldError(nameInput);
            commentMessage.textContent = "";
            nameInput.focus();
            return;
        }

        if (content === "") {
            showFieldError(contentInput);
            commentMessage.textContent = "";
            contentInput.focus();
            return;
        }

        comments.unshift({ name: name, content: content, time: nowText() });
        save(commentKey, comments);
        renderComments();

        commentForm.reset();
        hideFieldError(nameInput);
        hideFieldError(contentInput);
        commentMessage.textContent = "评论发表成功！";
        window.setTimeout(function () {
            if (commentMessage.textContent === "评论发表成功！") {
                commentMessage.textContent = "";
            }
        }, 2500);
    });

    commentForm.addEventListener("reset", function () {
        hideFieldError(nameInput);
        hideFieldError(contentInput);
        commentMessage.textContent = "";
    });

    renderComments();
}

// 7. 顶部横幅轮播图（有 #banner 且图多于 1 张时启用）
const banner = document.getElementById("banner");
const bannerImages = banner ? banner.querySelectorAll("img") : [];
let bannerIndex = 0;
let bannerTimer = null;

if (bannerImages.length > 1) {
    // 切换图片：先隐藏所有图，再显示当前这张
    function showBanner() {
        for (let i = 0; i < bannerImages.length; i++) {
            bannerImages[i].style.display = i === bannerIndex ? "block" : "none";
        }
    }

    // 自动播放：索引加 1，到末尾就回到第 1 张
    function autoPlay() {
        bannerIndex = (bannerIndex + 1) % bannerImages.length;
        showBanner();
        renderDots();
    }

    // 开始 / 暂停自动播放
    function startAutoPlay() {
        if (bannerTimer !== null) {
            clearInterval(bannerTimer);
        }
        bannerTimer = setInterval(autoPlay, 3000);
    }

    function stopAutoPlay() {
        if (bannerTimer !== null) {
            clearInterval(bannerTimer);
            bannerTimer = null;
        }
    }

    // 生成底部导航圆点，点击圆点切到对应图片
    const dotsBox = document.createElement("div");
    dotsBox.className = "carousel-dots";
    banner.appendChild(dotsBox);

    const dots = [];
    for (let i = 0; i < bannerImages.length; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", "切换到第" + (i + 1) + "张");
        (function (target) {
            dot.addEventListener("click", function () {
                bannerIndex = target;
                showBanner();
                renderDots();
                startAutoPlay();
            });
        })(i);
        dotsBox.appendChild(dot);
        dots.push(dot);
    }

    // 高亮当前图片对应的圆点
    function renderDots() {
        for (let i = 0; i < dots.length; i++) {
            dots[i].classList.toggle("active", i === bannerIndex);
        }
    }

    showBanner();
    renderDots();
    startAutoPlay();

    // 鼠标移上去暂停，移走继续
    banner.addEventListener("mouseover", stopAutoPlay);
    banner.addEventListener("mouseout", startAutoPlay);

    // 页面切到后台时暂停，回来后继续，避免无意义计时
    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            stopAutoPlay();
        } else {
            startAutoPlay();
        }
    });
}

// 8. 返回顶部按钮（所有页面通用，自动追加到右下角）
const backTop = document.createElement("button");
backTop.type = "button";
backTop.className = "back-top";
backTop.setAttribute("aria-label", "返回顶部");
backTop.textContent = "↑";
document.body.appendChild(backTop);

backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// 向下滚一点才显示，回到顶部就隐藏
window.addEventListener("scroll", function () {
    backTop.classList.toggle("show", window.scrollY > 320);
});

// 9. 登录 / 注册表单校验
// 空值失焦或提交时，输入框标红并冒出"⚠ 请填写此字段"。

// ---------- 登录 ----------
const loginForm = document.getElementById("login-form");

if (loginForm) {
    const loginMessage = document.getElementById("login-message");
    const usernameInput = document.getElementById("login-username");
    const passwordInput = document.getElementById("login-password");

    bindRequiredCheck(usernameInput);
    bindRequiredCheck(passwordInput);

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (usernameInput.value.trim() === "") {
            showFieldError(usernameInput);
            loginMessage.textContent = "";
            usernameInput.focus();
            return;
        }

        if (passwordInput.value.trim() === "") {
            showFieldError(passwordInput);
            loginMessage.textContent = "";
            passwordInput.focus();
            return;
        }

        hideFieldError(usernameInput);
        hideFieldError(passwordInput);
        loginMessage.textContent = "登录成功！（演示）";
        window.setTimeout(function () {
            if (loginMessage.textContent === "登录成功！（演示）") {
                loginMessage.textContent = "";
            }
        }, 2500);
    });

    loginForm.addEventListener("reset", function () {
        hideFieldError(usernameInput);
        hideFieldError(passwordInput);
        loginMessage.textContent = "";
    });
}

// ---------- 注册 ----------
const registerForm = document.getElementById("register-form");

if (registerForm) {
    const registerMessage = document.getElementById("register-message");
    const registerUsername = document.getElementById("register-username");
    const registerPassword = document.getElementById("register-password");
    const confirmPassword = document.getElementById("confirm-password");
    const registerEmail = document.getElementById("email");

    bindRequiredCheck(registerUsername);
    bindRequiredCheck(registerPassword);
    bindRequiredCheck(confirmPassword);
    bindRequiredCheck(registerEmail);

    // 确认密码要和密码一致
    confirmPassword.addEventListener("blur", function () {
        if (confirmPassword.value.trim() !== "" &&
            confirmPassword.value !== registerPassword.value) {
            showFieldError(confirmPassword, "两次密码不一致");
            registerMessage.textContent = "";
        }
    });

    // 邮箱格式简单检查
    registerEmail.addEventListener("blur", function () {
        const value = registerEmail.value.trim();
        if (value !== "" && value.indexOf("@") === -1) {
            showFieldError(registerEmail, "邮箱格式不正确");
            registerMessage.textContent = "";
        }
    });

    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (registerUsername.value.trim() === "") {
            showFieldError(registerUsername);
            registerMessage.textContent = "";
            registerUsername.focus();
            return;
        }

        if (registerPassword.value.trim() === "") {
            showFieldError(registerPassword);
            registerMessage.textContent = "";
            registerPassword.focus();
            return;
        }

        if (confirmPassword.value.trim() === "") {
            showFieldError(confirmPassword);
            registerMessage.textContent = "";
            confirmPassword.focus();
            return;
        }

        if (confirmPassword.value !== registerPassword.value) {
            showFieldError(confirmPassword, "两次密码不一致");
            registerMessage.textContent = "";
            confirmPassword.focus();
            return;
        }

        if (registerEmail.value.trim() === "") {
            showFieldError(registerEmail);
            registerMessage.textContent = "";
            registerEmail.focus();
            return;
        }

        if (registerEmail.value.indexOf("@") === -1) {
            showFieldError(registerEmail, "邮箱格式不正确");
            registerMessage.textContent = "";
            registerEmail.focus();
            return;
        }

        registerMessage.textContent = "注册成功！（演示）";
        window.setTimeout(function () {
            if (registerMessage.textContent === "注册成功！（演示）") {
                registerMessage.textContent = "";
            }
        }, 2500);
    });

    registerForm.addEventListener("reset", function () {
        hideFieldError(registerUsername);
        hideFieldError(registerPassword);
        hideFieldError(confirmPassword);
        hideFieldError(registerEmail);
        registerMessage.textContent = "";
    });
}
