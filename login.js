document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const showRegisterLink = document.getElementById('show-register');
    const showLoginLink = document.getElementById('show-login');

    const loginUsernameInput = document.getElementById('login-username');
    const loginPasswordInput = document.getElementById('login-password');
    const registerUsernameInput = document.getElementById('register-username');
    const registerPasswordInput = document.getElementById('register-password');

    // フォームの表示切り替え
    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    });

    // 新規登録処理
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = registerUsernameInput.value.trim();
        const password = registerPasswordInput.value.trim();

        if (!username || !password) {
            alert('IDとパスワードを入力してください。');
            return;
        }

        let users = JSON.parse(localStorage.getItem('users')) || {};

        if (users[username]) {
            alert('このIDは既に登録されています。');
            return;
        }

        users[username] = password; // パスワードは平文で保存（簡易実装）
        localStorage.setItem('users', JSON.stringify(users));
        alert('登録が完了しました。ログインしてください。');

        registerUsernameInput.value = '';
        registerPasswordInput.value = '';
        loginUsernameInput.value = username; // 登録したIDをログインフォームに自動入力
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    });

    // ログイン処理
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = loginUsernameInput.value.trim();
        const password = loginPasswordInput.value.trim();

        if (!username || !password) {
            alert('IDとパスワードを入力してください。');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users')) || {};

        if (users[username] && users[username] === password) {
            localStorage.setItem('currentUser', username); // 現在のユーザーを保存
            window.location.href = 'index.html'; // メインページへリダイレクト
        } else {
            alert('IDまたはパスワードが間違っています。');
        }
    });

    // ページ読み込み時にログイン状態をチェック
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        // ログイン済みであれば直接メインページへ
        window.location.href = 'index.html';
    }
});