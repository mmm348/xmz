// DOM 元素
const productGrid = document.getElementById('product-grid');
const cartModal = document.getElementById('cart-modal');
const cartIcon = document.querySelector('.cart-icon');
const closeCart = document.getElementById('close-cart');
const cartItems = document.getElementById('cart-items');
const totalPrice = document.getElementById('total-price');
const cartCount = document.querySelector('.cart-count');
const checkoutBtn = document.getElementById('checkout-btn');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const customerServiceIcon = document.getElementById('customer-service-icon');
const customerServiceModal = document.getElementById('customer-service-modal');
const closeCustomerService = document.getElementById('close-customer-service');
const customerServiceMessages = document.getElementById('customer-service-messages');
const customerServiceInput = document.getElementById('customer-service-input');
const sendMessageBtn = document.getElementById('send-message-btn');

// 后端 API URL
const BACKEND_URL = 'http://localhost:3000/api/chat';

// 购物车数据
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// 初始化页面
function init() {
    renderProducts();
    updateCart();
    bindEvents();
}

// 渲染商品
function renderProducts() {
    productGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">¥${product.price.toFixed(2)}</p>
                <p class="product-description">${product.description}</p>
                <button class="add-to-cart" data-id="${product.id}">加入购物车</button>
            </div>
        `;
        productGrid.appendChild(productCard);
    });
}

// 绑定事件
function bindEvents() {
    // 商品卡片点击事件
    productGrid.addEventListener('click', function(e) {
        // 如果点击的是加入购物车按钮，执行添加操作
        if (e.target.classList.contains('add-to-cart')) {
            const productId = parseInt(e.target.dataset.id);
            addToCart(productId);
        }
        // 如果点击的是商品卡片的其他部分，跳转到商品详情页面
        else {
            const productCard = e.target.closest('.product-card');
            if (productCard) {
                const addToCartBtn = productCard.querySelector('.add-to-cart');
                if (addToCartBtn) {
                    const productId = parseInt(addToCartBtn.dataset.id);
                    window.location.href = `product-detail.html?id=${productId}`;
                }
            }
        }
    });

    // 购物车图标点击事件
    cartIcon.addEventListener('click', function() {
        cartModal.classList.add('active');
    });

    // 关闭购物车按钮事件
    closeCart.addEventListener('click', function() {
        cartModal.classList.remove('active');
    });

    // 点击模态框外部关闭
    cartModal.addEventListener('click', function(e) {
        if (e.target === cartModal) {
            cartModal.classList.remove('active');
        }
    });

    // 结账按钮事件
    checkoutBtn.addEventListener('click', function() {
        if (cart.length > 0) {
            // 调用资金介入接口
            processPayment();
        } else {
            alert('购物车为空，请先添加商品！');
        }
    });

    // 购物车项目事件委托
    cartItems.addEventListener('click', function(e) {
        // 减少数量按钮
        if (e.target.classList.contains('decrease-btn')) {
            const productId = parseInt(e.target.dataset.id);
            updateQuantity(productId, -1);
        }
        // 增加数量按钮
        else if (e.target.classList.contains('increase-btn')) {
            const productId = parseInt(e.target.dataset.id);
            updateQuantity(productId, 1);
        }
        // 删除商品按钮
        else if (e.target.classList.contains('remove-item')) {
            const productId = parseInt(e.target.dataset.id);
            removeFromCart(productId);
        }
    });

    // 搜索按钮点击事件
    searchBtn.addEventListener('click', function() {
        const searchTerm = searchInput.value.trim();
        searchProducts(searchTerm);
    });

    // 搜索输入框回车事件
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const searchTerm = searchInput.value.trim();
            searchProducts(searchTerm);
        }
    });

    // 客服图标点击事件
    if (customerServiceIcon) {
        customerServiceIcon.addEventListener('click', function() {
            customerServiceModal.classList.add('active');
        });
    }

    // 关闭客服聊天窗口事件
    if (closeCustomerService) {
        closeCustomerService.addEventListener('click', function() {
            customerServiceModal.classList.remove('active');
        });
    }

    // 点击客服聊天窗口外部关闭
    if (customerServiceModal) {
        customerServiceModal.addEventListener('click', function(e) {
            if (e.target === customerServiceModal) {
                customerServiceModal.classList.remove('active');
            }
        });
    }

    // 发送消息按钮点击事件
    if (sendMessageBtn) {
        sendMessageBtn.addEventListener('click', function() {
            sendMessage();
        });
    }

    // 客服输入框回车事件
    if (customerServiceInput) {
        customerServiceInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
}

// 添加商品到购物车
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart();
    updateCart();
    showNotification('商品已添加到购物车！');
}

// 从购物车移除商品
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCart();
}

// 更新商品数量
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        saveCart();
        updateCart();
    }
}

// 保存购物车到本地存储
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// 更新购物车显示
function updateCart() {
    // 更新购物车数量
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;

    // 更新购物车内容
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">购物车为空</div>';
        totalPrice.textContent = '¥0.00';
        return;
    }

    cartItems.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <h4 class="cart-item-name">${item.name}</h4>
                <p class="cart-item-price">¥${item.price.toFixed(2)}</p>
                <div class="cart-item-quantity">
                    <button class="quantity-btn decrease-btn" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn increase-btn" data-id="${item.id}">+</button>
                </div>
                <button class="remove-item" data-id="${item.id}">删除</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });

    totalPrice.textContent = `¥${total.toFixed(2)}`;
}

// 显示通知
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background-color: #2ecc71;
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 2000);
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 资金介入接口
function processPayment() {
    // 计算总金额
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // 显示支付方式选择
    const paymentMethod = prompt(`请选择支付方式：\n1. 微信支付\n2. 支付宝\n3. 银行卡支付\n\n总金额：¥${total.toFixed(2)}`);
    
    if (!paymentMethod) {
        // 用户取消支付
        return;
    }
    
    // 模拟支付处理
    showNotification('正在处理支付...');
    
    setTimeout(() => {
        // 模拟支付成功
        showNotification('支付成功！');
        
        // 清空购物车
        cart = [];
        saveCart();
        updateCart();
        cartModal.classList.remove('active');
        
        // 显示订单成功信息
        alert('订单已提交，感谢您的购买！');
    }, 2000);
}

// 商品搜索功能
function searchProducts(searchTerm) {
    if (!searchTerm) {
        // 如果搜索词为空，显示所有商品
        renderProducts();
        return;
    }
    
    // 过滤商品
    const filteredProducts = products.filter(product => {
        return (
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });
    
    if (filteredProducts.length === 0) {
        // 没有找到相关商品
        alert('没有找到相关商品');
        return;
    }
    
    // 跳转到第一个匹配的商品详情页面
    const firstProduct = filteredProducts[0];
    window.location.href = `product-detail.html?id=${firstProduct.id}`;
}

// 发送消息函数
function sendMessage() {
    const message = customerServiceInput.value.trim();
    if (!message) return;
    
    // 添加用户消息
    addMessage(message, 'user');
    
    // 清空输入框
    customerServiceInput.value = '';
    
    // 显示处理中通知
    showNotification('正在处理您的请求...');
    
    // 通过后端服务器发送请求
    fetch(BACKEND_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('请求失败');
        }
        return response.json();
    })
    .then(data => {
        addMessage(data.reply, 'bot');
    })
    .catch(error => {
        console.error('Error:', error);
        addMessage('抱歉，我暂时无法回答您的问题，请稍后再试。', 'bot');
    });
}

// 添加消息到聊天界面
function addMessage(text, sender) {
    const messagesContainer = document.getElementById('customer-service-messages');
    if (!messagesContainer) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    messageDiv.innerHTML = `
        <div class="message-content">
            <p>${text}</p>
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    
    // 滚动到底部
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}



// 初始化页面
init();