document.addEventListener('DOMContentLoaded', () => {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
        window.location.href = 'login.html'; // ログインしていない場合はログインページへリダイレクト
        return;
    }

    document.getElementById('current-user').textContent = currentUser; // 現在のユーザー名を表示

    const logoutBtn = document.getElementById('logout-btn');
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('currentUser'); // ユーザー情報を削除
        window.location.href = 'login.html'; // ログインページへリダイレクト
    });

    const subscriptionForm = document.getElementById('subscription-form');
    const serviceNameInput = document.getElementById('service-name');
    const monthlyFeeInput = document.getElementById('monthly-fee');
    const subscriptionTypeInput = document.getElementById('subscription-type'); // Hidden input
    const subscriptionTypeSelector = document.getElementById('subscription-type-selector'); // Button container
    const subscriptionTypeButtons = subscriptionTypeSelector.querySelectorAll('.type-btn'); // Buttons
    const necessityInput = document.getElementById('necessity'); // Hidden input
    const necessitySelector = document.getElementById('necessity-selector'); // Button container
    const necessityButtons = necessitySelector.querySelectorAll('.necessity-btn'); // Buttons
    const cancellationMethodInput = document.getElementById('cancellation-method');
    const paymentDateInput = document.getElementById('payment-date');
    const subscriptionList = document.getElementById('subscription-list');
    const monthlyTotalAmountSpan = document.getElementById('monthly-total-amount');
    const yearlyTotalAmountSpan = document.getElementById('yearly-total-amount');

    const SUBSCRIPTION_KEY = `subscriptions_${currentUser}`; // ユーザーごとのキーに変更
    let subscriptions = JSON.parse(localStorage.getItem(SUBSCRIPTION_KEY)) || [];

    // Function to set the active necessity button
    const setActiveNecessityButton = (value) => {
        necessityButtons.forEach(button => {
            if (button.dataset.value === value) {
                button.classList.add('active');
                necessityInput.value = value; // Update hidden input
            } else {
                button.classList.remove('active');
            }
        });
    };

    // Event listener for necessity buttons
    necessitySelector.addEventListener('click', (e) => {
        if (e.target.classList.contains('necessity-btn')) {
            setActiveNecessityButton(e.target.dataset.value);
        }
    });

    // Function to set the active subscription type button
    const setActiveSubscriptionTypeButton = (value) => {
        subscriptionTypeButtons.forEach(button => {
            if (button.dataset.value === value) {
                button.classList.add('active');
                subscriptionTypeInput.value = value; // Update hidden input
            } else {
                button.classList.remove('active');
            }
        });
    };

    // Event listener for subscription type buttons
    subscriptionTypeSelector.addEventListener('click', (e) => {
        if (e.target.classList.contains('type-btn')) {
            setActiveSubscriptionTypeButton(e.target.dataset.value);
        }
    });

    // Set initial active buttons
    setActiveNecessityButton(necessityInput.value);
    setActiveSubscriptionTypeButton(subscriptionTypeInput.value);

    const renderSubscriptions = () => {
        subscriptionList.innerHTML = '';
        subscriptions.forEach((sub, index) => {
            const li = document.createElement('li');
            li.classList.add(sub.necessity + '-item'); // Add class for styling MUST/WANT
            li.innerHTML = `
                <div class="subscription-summary">
                    <span class="service-name">${sub.name}</span>
                    <span class="necessity-display ${sub.necessity}">${sub.necessity === 'must' ? 'MUST' : 'WANT'}</span>
                    <span class="fee">${sub.fee.toLocaleString()} 円</span>
                    <button class="toggle-details-btn" data-index="${index}">▼</button>
                </div>
                <div class="subscription-details-expanded hidden" id="details-${index}">
                    <p>期間: ${sub.type === 'monthly' ? '月単位' : '年単位'}</p>
                    ${sub.paymentDate ? `<p>支払い日: ${sub.paymentDate}日</p>` : ''}
                    ${sub.cancellationMethod ? `<p>解約方法: ${sub.cancellationMethod}</p>` : ''}
                </div>
                <button class="delete-btn" data-index="${index}">削除</button>
            `;
            subscriptionList.appendChild(li);
        });
        updateTotalAmount();
    };

    const updateTotalAmount = () => {
        let monthlyTotal = 0;
        let yearlyTotal = 0;

        subscriptions.forEach(sub => {
            if (sub.type === 'monthly') {
                monthlyTotal += sub.fee;
                yearlyTotal += sub.fee * 12;
            } else { // yearly
                monthlyTotal += sub.fee / 12;
                yearlyTotal += sub.fee;
            }
        });

        monthlyTotalAmountSpan.textContent = Math.round(monthlyTotal).toLocaleString();
        yearlyTotalAmountSpan.textContent = Math.round(yearlyTotal).toLocaleString();
    };

    const addSubscription = (name, fee, type, necessity, cancellationMethod, paymentDate) => {
        subscriptions.push({ name, fee, type, necessity, cancellationMethod, paymentDate });
        localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(subscriptions)); // ユーザーごとのキーで保存
        renderSubscriptions();
    };

    const deleteSubscription = (index) => {
        subscriptions.splice(index, 1);
        localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(subscriptions)); // ユーザーごとのキーで保存
        renderSubscriptions();
    };

    subscriptionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const serviceName = serviceNameInput.value.trim();
        const fee = parseInt(monthlyFeeInput.value, 10);
        const type = subscriptionTypeInput.value; // Read from hidden input
        const necessity = necessityInput.value; // Read from hidden input
        const cancellationMethod = cancellationMethodInput.value.trim();
        const paymentDate = paymentDateInput.value ? parseInt(paymentDateInput.value, 10) : null;

        if (serviceName && !isNaN(fee) && fee >= 0) {
            addSubscription(serviceName, fee, type, necessity, cancellationMethod, paymentDate);
            serviceNameInput.value = '';
            monthlyFeeInput.value = '';
            setActiveSubscriptionTypeButton('monthly'); // Reset to default
            setActiveNecessityButton('must'); // Reset necessity to default 'must'
            cancellationMethodInput.value = '';
            paymentDateInput.value = '';
        } else {
            alert('有効なサービス名と料金を入力してください。');
        }
    });

    subscriptionList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const index = parseInt(e.target.dataset.index, 10);
            deleteSubscription(index);
        } else if (e.target.classList.contains('toggle-details-btn')) {
            const index = parseInt(e.target.dataset.index, 10);
            const detailsElement = document.getElementById(`details-${index}`);
            detailsElement.classList.toggle('hidden');
            e.target.textContent = detailsElement.classList.contains('hidden') ? '▼' : '▲';
        }
    });

    renderSubscriptions();
});