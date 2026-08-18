document.addEventListener('DOMContentLoaded', () => {
  const CART_KEY = 'kayanCoffeeCart';

  const getCart = () => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch (error) {
      return [];
    }
  };

  const saveCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  };

  const parsePrice = (text) => {
    const value = Number(String(text).replace(/[^\d.]/g, ''));
    return Number.isFinite(value) ? value : 0;
  };

  const DRINK_SIZE_MULTIPLIERS = {
    صغير: 1,
    متوسط: 1.35,
    كبير: 1.7
  };

  const formatPrice = (value) => `${Number(value).toFixed(1).replace(/\.0$/, '')} دولار`;

  const heroSlides = document.querySelectorAll('.hero-slide');
  if (heroSlides.length) {
    let currentSlide = 0;

    const showNextSlide = () => {
      heroSlides.forEach((slide, index) => {
        slide.style.display = index === currentSlide ? 'block' : 'none';
      });
      currentSlide = (currentSlide + 1) % heroSlides.length;
    };

    heroSlides.forEach((slide, index) => {
      slide.style.display = index === 0 ? 'block' : 'none';
    });

    setInterval(showNextSlide, 2500);
  }

  const drinkModal = document.getElementById('drinkModal');
  const drinkCards = document.querySelectorAll('.drink-card');
  const drinkModalImage = document.getElementById('drinkModalImage');
  const drinkModalTitle = document.getElementById('drinkModalTitle');
  const drinkModalDescription = document.getElementById('drinkModalDescription');
  const drinkModalPrice = document.getElementById('drinkModalPrice');
  const drinkModalOptions = document.getElementById('drinkModalOptions');
  const drinkAddBtn = document.getElementById('drinkAddBtn');
  const drinkConfirmation = document.getElementById('drinkConfirmation');
  const modalCloseBtn = document.querySelector('.drink-modal-close');
  const drinkSizeButtons = document.querySelectorAll('.drink-size-btn');
  const drinkQuantityInput = document.getElementById('drinkQuantity');
  const qtyButtons = document.querySelectorAll('.qty-btn');
  const cartSummaryToggle = document.getElementById('cartSummaryToggle');
  const cartPanel = document.getElementById('cartPanel');
  const cartPanelClose = document.getElementById('cartPanelClose');
  const cartSummaryCount = document.getElementById('cartSummaryCount');
  const cartSummaryTotal = document.getElementById('cartSummaryTotal');
  const cartGrandTotal = document.getElementById('cartGrandTotal');
  const cartList = document.getElementById('cartList');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const sendOrderBtn = document.getElementById('sendOrderBtn');
  const cartToast = document.getElementById('cartToast');

  const showToast = (message) => {
    if (!cartToast) return;
    cartToast.textContent = message;
    cartToast.classList.add('is-visible');
    clearTimeout(showToast.timeoutId);
    showToast.timeoutId = setTimeout(() => {
      cartToast.classList.remove('is-visible');
    }, 1800);
  };

  const normalizeCartItem = (item) => {
    const quantity = Number(item.quantity) > 0 ? Number(item.quantity) : 1;
    const unitPrice = Number(item.unitPrice) > 0 ? Number(item.unitPrice) : (Number(item.price || 0) / quantity || 0);
    const price = Number((unitPrice * quantity).toFixed(2));
    return {
      ...item,
      quantity,
      unitPrice,
      price
    };
  };

  let cart = getCart().map(normalizeCartItem);
  let activeDrinkName = '';
  let selectedDrinkOptions = [];
  let selectedDrinkSize = 'صغير';
  let selectedDrinkQuantity = 1;
  let activeDrinkBasePrice = 0;

  const renderCart = () => {
    if (!cartSummaryCount || !cartSummaryTotal || !cartGrandTotal || !cartList) return;

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    cartSummaryCount.textContent = String(cart.length);
    cartSummaryTotal.textContent = total + ' دولار';
    cartGrandTotal.textContent = total + ' دولار';
    saveCart(cart);
    cartList.innerHTML = '';

    if (cart.length === 0) {
      const emptyItem = document.createElement('li');
      emptyItem.className = 'empty-cart';
      emptyItem.textContent = 'لا توجد طلبات حتى الآن.';
      cartList.appendChild(emptyItem);
      return;
    }

    cart.forEach((item, index) => {
      const li = document.createElement('li');

      const head = document.createElement('div');
      head.className = 'cart-item-head';
      head.innerHTML = `
        <span>${item.name}</span>
        <strong>${item.price} دولار</strong>
      `;

      const meta = document.createElement('div');
      meta.className = 'cart-item-meta';
      meta.textContent = `${item.option} • ${item.size} • الكمية: ${item.quantity || 1}`;

      const controls = document.createElement('div');
      controls.className = 'cart-item-controls';

      const qtyBox = document.createElement('div');
      qtyBox.className = 'cart-item-qty';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.textContent = '−';
      minusBtn.addEventListener('click', () => {
        const nextQty = Math.max(1, (Number(item.quantity) || 1) - 1);
        item.quantity = nextQty;
        item.price = Number((Number(item.unitPrice || (Number(item.price) / Math.max(Number(item.quantity) || 1, 1))) * nextQty).toFixed(2));
        saveCart(cart);
        renderCart();
      });

      const qtyValue = document.createElement('span');
      qtyValue.textContent = String(item.quantity || 1);

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.textContent = '+';
      plusBtn.addEventListener('click', () => {
        const nextQty = Math.min(20, (Number(item.quantity) || 1) + 1);
        item.quantity = nextQty;
        item.price = Number((Number(item.unitPrice || (Number(item.price) / Math.max(Number(item.quantity) || 1, 1))) * nextQty).toFixed(2));
        saveCart(cart);
        renderCart();
      });

      qtyBox.appendChild(minusBtn);
      qtyBox.appendChild(qtyValue);
      qtyBox.appendChild(plusBtn);

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'cart-item-delete';
      deleteBtn.textContent = 'حذف';
      deleteBtn.addEventListener('click', () => {
        cart.splice(index, 1);
        saveCart(cart);
        renderCart();
      });

      controls.appendChild(qtyBox);
      controls.appendChild(deleteBtn);

      li.appendChild(head);
      li.appendChild(meta);
      li.appendChild(controls);
      cartList.appendChild(li);
    });
  };

  if (drinkModal && drinkCards.length) {
    const updatePriceDisplay = () => {
      const multiplier = DRINK_SIZE_MULTIPLIERS[selectedDrinkSize] || 1;
      const finalPrice = activeDrinkBasePrice * multiplier * selectedDrinkQuantity;
      if (drinkModalPrice) {
        drinkModalPrice.textContent = formatPrice(finalPrice);
      }
    };

    const openDrinkModal = (card) => {
      activeDrinkName = card.dataset.name;
      selectedDrinkOptions = [];
      selectedDrinkSize = 'صغير';
      selectedDrinkQuantity = 1;
      activeDrinkBasePrice = parsePrice(card.dataset.price || card.dataset.basePrice || '0');
      drinkModalImage.src = card.dataset.image;
      drinkModalImage.alt = card.dataset.name;
      drinkModalTitle.textContent = card.dataset.name;
      drinkModalDescription.textContent = card.dataset.description;
      drinkModalOptions.innerHTML = '';
      if (drinkQuantityInput) {
        drinkQuantityInput.value = '1';
      }
      if (drinkConfirmation) {
        drinkConfirmation.textContent = '';
      }

      drinkModal.style.display = 'flex';
      drinkModal.classList.remove('is-open');
      requestAnimationFrame(() => {
        const cardRect = card.getBoundingClientRect();
        const modalRect = drinkModal.getBoundingClientRect();
        const startX = cardRect.left + cardRect.width / 2 - modalRect.left;
        const startY = cardRect.top + cardRect.height / 2 - modalRect.top;
        const endX = modalRect.width / 2;
        const endY = modalRect.height / 2;

        drinkModal.style.setProperty('--start-x', `${startX - endX}px`);
        drinkModal.style.setProperty('--start-y', `${startY - endY}px`);
        drinkModal.classList.add('is-open');
      });

      const options = (card.dataset.options || '').split('|').filter(Boolean);

      options.forEach((item) => {
        const optionBtn = document.createElement('button');
        optionBtn.type = 'button';
        const isSelected = selectedDrinkOptions.includes(item);
        optionBtn.className = 'drink-option-btn' + (isSelected ? ' is-selected' : '');
        optionBtn.textContent = item;
        optionBtn.addEventListener('click', () => {
          if (selectedDrinkOptions.includes(item)) {
            selectedDrinkOptions = selectedDrinkOptions.filter((selectedItem) => selectedItem !== item);
          } else {
            selectedDrinkOptions = [...selectedDrinkOptions, item];
          }
          document.querySelectorAll('.drink-option-btn').forEach((btn) => {
            btn.classList.toggle('is-selected', selectedDrinkOptions.includes(btn.textContent));
          });
        });
        drinkModalOptions.appendChild(optionBtn);
      });

      drinkSizeButtons.forEach((btn) => {
        const isSelected = btn.dataset.size === selectedDrinkSize;
        btn.classList.toggle('is-selected', isSelected);
        btn.setAttribute('aria-pressed', String(isSelected));
      });

      updatePriceDisplay();
      drinkModal.setAttribute('aria-hidden', 'false');
    };

    drinkCards.forEach((card) => {
      card.addEventListener('click', () => openDrinkModal(card));
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openDrinkModal(card);
        }
      });
    });

    const closeDrinkModal = () => {
      drinkModal.classList.remove('is-open');
      drinkModal.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        drinkModal.style.display = 'none';
      }, 180);
    };

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeDrinkModal);
    }

    if (drinkAddBtn) {
      drinkAddBtn.addEventListener('click', () => {
        if (!activeDrinkName) return;
        const optionText = selectedDrinkOptions.length ? selectedDrinkOptions.join(' + ') : 'بدون إضافة';
        const unitPrice = activeDrinkBasePrice * (DRINK_SIZE_MULTIPLIERS[selectedDrinkSize] || 1);
        const totalPrice = unitPrice * selectedDrinkQuantity;

        cart.push({
          name: activeDrinkName,
          option: optionText,
          size: selectedDrinkSize,
          quantity: selectedDrinkQuantity,
          unitPrice: unitPrice,
          price: totalPrice
        });

        if (drinkConfirmation) {
          drinkConfirmation.textContent = 'تمت إضافة ' + activeDrinkName + ' (' + optionText + ') - الحجم: ' + selectedDrinkSize + ' - الكمية: ' + selectedDrinkQuantity + ' إلى الطلب.';
        }

        saveCart(cart);
        renderCart();
        showToast('تمت إضافة ' + activeDrinkName + ' إلى الطلب');
      });
    }

    drinkSizeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDrinkSize = btn.dataset.size;
        drinkSizeButtons.forEach((sizeBtn) => {
          const isSelected = sizeBtn === btn;
          sizeBtn.classList.toggle('is-selected', isSelected);
          sizeBtn.setAttribute('aria-pressed', String(isSelected));
        });

        updatePriceDisplay();
      });
    });

    if (drinkQuantityInput) {
      drinkQuantityInput.addEventListener('input', (event) => {
        const value = Number(event.target.value || 1);
        selectedDrinkQuantity = Number.isFinite(value) && value > 0 ? Math.min(value, 20) : 1;
        event.target.value = String(selectedDrinkQuantity);
        updatePriceDisplay();
      });
    }

    qtyButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const action = button.dataset.action;
        const currentValue = Number(drinkQuantityInput.value || 1);
        const nextValue = action === 'increase' ? currentValue + 1 : currentValue - 1;
        selectedDrinkQuantity = Math.max(1, Math.min(nextValue, 20));
        if (drinkQuantityInput) {
          drinkQuantityInput.value = String(selectedDrinkQuantity);
        }
        updatePriceDisplay();
      });
    });

    drinkModal.addEventListener('click', (event) => {
      if (event.target === drinkModal) {
        closeDrinkModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drinkModal.classList.contains('is-open')) {
        closeDrinkModal();
      }
    });
  }

  if (cartSummaryToggle && cartPanel) {
    cartSummaryToggle.addEventListener('click', () => {
      const isHidden = cartPanel.hasAttribute('hidden');
      cartPanel.toggleAttribute('hidden', !isHidden);
    });
  }

  if (cartPanelClose) {
    cartPanelClose.addEventListener('click', () => {
      cartPanel.setAttribute('hidden', 'hidden');
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      cart = [];
      saveCart(cart);
      renderCart();
    });
  }

  if (sendOrderBtn) {
    sendOrderBtn.addEventListener('click', () => {
      if (!cart.length) {
        if (drinkConfirmation) {
          drinkConfirmation.textContent = 'لا توجد عناصر في الطلب حتى الآن.';
        }
        return;
      }

      saveCart(cart);
      window.location.href = 'booking.html';
    });
  }

  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    const bookingSuccess = document.getElementById('bookingSuccess');
    const bookingSummaryList = document.getElementById('bookingSummaryList');
    const bookingSummaryTotal = document.getElementById('bookingSummaryTotal');
    const tableChoices = document.querySelectorAll('.table-choice');

    const selectedTableInput = document.createElement('input');
    selectedTableInput.type = 'hidden';
    selectedTableInput.id = 'selected-table';
    selectedTableInput.name = 'selected-table';
    selectedTableInput.value = 'طاولة 1';

    if (!bookingForm.querySelector('#selected-table')) {
      bookingForm.appendChild(selectedTableInput);
    }

    const renderBookingSummary = () => {
      const cartItems = getCart();
      bookingSummaryList.innerHTML = '';

      if (!cartItems.length) {
        bookingSummaryList.innerHTML = '<p class="empty-order-summary">لا توجد عناصر في الطلب الحالي.</p>';
        bookingSummaryTotal.textContent = '0 دولار';
        return;
      }

      const total = cartItems.reduce((sum, item) => sum + item.price, 0);
      bookingSummaryTotal.textContent = total + ' دولار';

      cartItems.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'booking-summary-item';
        row.innerHTML = `
          <div>
            <strong>${item.name}</strong>
            <small>${item.option} • ${item.size} • الكمية: ${item.quantity || 1}</small>
          </div>
          <span>${item.price} دولار</span>
        `;
        bookingSummaryList.appendChild(row);
      });
    };

    tableChoices.forEach((button) => {
      button.addEventListener('click', () => {
        if (button.disabled) return;
        tableChoices.forEach((item) => item.classList.toggle('is-selected', item === button));
        selectedTableInput.value = button.dataset.table;
      });
    });

    bookingForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const name = document.getElementById('booking-name').value.trim();
      const phone = document.getElementById('booking-phone').value.trim();
      const date = document.getElementById('booking-date').value;
      const time = document.getElementById('booking-time').value;
      const guests = document.getElementById('booking-guests').value;
      const notes = document.getElementById('booking-notes').value.trim();
      const selectedTable = selectedTableInput.value || 'غير محدد';
      const cartItems = getCart();
      const orderLines = cartItems.length
        ? cartItems.map((item) => '- ' + item.name + ' | ' + item.option + ' | ' + item.size + ' | الكمية: ' + (item.quantity || 1) + ' | ' + item.price + ' دولار').join('\n')
        : 'لا توجد عناصر مختارة.';
      const total = cartItems.reduce((sum, item) => sum + item.price, 0);

      const subject = encodeURIComponent('حجز طاولة جديد');
      const body = encodeURIComponent(
        'الاسم: ' + name + '\n' +
        'رقم الهاتف: ' + phone + '\n' +
        'تاريخ الحجز: ' + date + '\n' +
        'الوقت: ' + time + '\n' +
        'عدد الأشخاص: ' + guests + '\n' +
        'الطاولة المختارة: ' + selectedTable + '\n\n' +
        'طلب العميل:\n' + orderLines + '\n\n' +
        'الإجمالي: ' + total + ' دولار\n\n' +
        'ملاحظات: ' + (notes || 'لا توجد ملاحظات')
      );

      window.location.href = 'mailto:info@kiyancoffee.com?subject=' + subject + '&body=' + body;

      if (bookingSuccess) {
        bookingSuccess.textContent = 'تم إرسال طلب الحجز بنجاح، وسيتم التواصل معكم قريباً.';
      }

      bookingForm.reset();
      selectedTableInput.value = 'طاولة 1';
      tableChoices.forEach((item) => item.classList.toggle('is-selected', item.dataset.table === 'طاولة 1'));
    });

    renderBookingSummary();
  }

  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameField = document.getElementById('name');
      const messageBox = document.createElement('p');
      messageBox.className = 'form-status';
      messageBox.textContent = 'تم إرسال رسالتك بنجاح، وسنقوم بالرد عليك قريباً.';

      const existingStatus = contactForm.querySelector('.form-status');
      if (existingStatus) {
        existingStatus.remove();
      }

      contactForm.appendChild(messageBox);
      contactForm.reset();
      if (nameField) {
        nameField.focus();
      }
    });
  }

  renderCart();
});
