let contacts = JSON.parse(localStorage.getItem('contacts')) || [];

let currentPhotoData = null;

const contactsList = document.getElementById('contactsList');
const emptyState = document.getElementById('emptyState');
const contactsSubtitle = document.getElementById('contactsSubtitle');
const favoritesList = document.getElementById('favoritesList');
const emergencyList = document.getElementById('emergencyList');
const favEmptyMsg = document.getElementById('favEmptyMsg');
const emgEmptyMsg = document.getElementById('emgEmptyMsg');

const totalCount = document.getElementById('totalCount');
const favCount = document.getElementById('favCount');
const emgCount = document.getElementById('emgCount');

const searchInput = document.getElementById('searchInput');

const modalOverlay = document.getElementById('contactModalOverlay');
const modalTitle = document.getElementById('modalTitle');
const contactForm = document.getElementById('contactForm');
const contactIdInput = document.getElementById('contactId');

const fullNameInput = document.getElementById('fullName');
const phoneNumberInput = document.getElementById('phoneNumber');
const emailInput = document.getElementById('email');
const addressInput = document.getElementById('address');
const groupInput = document.getElementById('group');
const notesInput = document.getElementById('notes');
const isFavoriteInput = document.getElementById('isFavorite');
const isEmergencyInput = document.getElementById('isEmergency');

const photoInput = document.getElementById('photoInput');
const photoPreview = document.getElementById('photoPreview');

const openAddModalBtn = document.getElementById('openAddModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');

function saveContacts() {
  localStorage.setItem('contacts', JSON.stringify(contacts));
}

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function isValidName(name) {
  const regex = /^[A-Za-z\u0600-\u06FF\s]{2,50}$/;
  return regex.test(name.trim());
}

function isValidPhone(phone) {
  const regex = /^01[0125][0-9]{8}$/;
  return regex.test(phone.trim());
}

function isValidEmail(email) {
  if (email.trim() === '') return true; 
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

function showError(inputEl) {
  inputEl.closest('.form-group').classList.add('error');
}

function clearError(inputEl) {
  inputEl.closest('.form-group').classList.remove('error');
}

function clearAllErrors() {
  document.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));
}

function openModal() {
  modalOverlay.classList.add('show');
}

function closeModal() {
  modalOverlay.classList.remove('show');
  resetForm();
}

function resetForm() {
  contactForm.reset();
  contactIdInput.value = '';
  currentPhotoData = null;
  photoPreview.innerHTML = '<i class="fa-solid fa-user"></i>';
  clearAllErrors();
  modalTitle.textContent = 'Add New Contact';
}

if (openAddModalBtn) {
  openAddModalBtn.addEventListener('click', () => {
    resetForm();
    openModal();
  });
}

if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

if (modalOverlay) {
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
}

if (photoInput) {
  photoInput.addEventListener('change', () => {
    const file = photoInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      currentPhotoData = e.target.result;
      photoPreview.innerHTML = `<img src="${currentPhotoData}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  });
}

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAllErrors();

    const name = fullNameInput.value.trim();
    const phone = phoneNumberInput.value.trim();
    const email = emailInput.value.trim();

    let isValid = true;

    if (!isValidName(name)) {
      showError(fullNameInput);
      isValid = false;
    }

    if (!isValidPhone(phone)) {
      showError(phoneNumberInput);
      isValid = false;
    }

    if (!isValidEmail(email)) {
      showError(emailInput);
      isValid = false;
    }

    if (!isValid) return;

    const editingId = contactIdInput.value;

    const contactData = {
      id: editingId ? editingId : Date.now().toString(),
      name,
      phone,
      email,
      address: addressInput.value.trim(),
      group: groupInput.value,
      notes: notesInput.value.trim(),
      isFavorite: isFavoriteInput.checked,
      isEmergency: isEmergencyInput.checked,
      photo: currentPhotoData
    };

    if (editingId) {
      const index = contacts.findIndex(c => c.id === editingId);
    
      if (!contactData.photo) {
        contactData.photo = contacts[index].photo;
      }
      contacts[index] = contactData;
      saveContacts();
      renderAll();
      closeModal();

      Swal.fire({
        icon: 'success',
        title: 'Contact Updated!',
        text: `${name}'s information has been updated successfully.`,
        confirmButtonColor: '#7c3aed',
        timer: 2000,
        timerProgressBar: true
      });

    } else {
      contacts.push(contactData);
      saveContacts();
      renderAll();
      closeModal();

      Swal.fire({
        icon: 'success',
        title: 'Contact Added!',
        text: `${name} has been added to your contacts.`,
        confirmButtonColor: '#7c3aed',
        timer: 2000,
        timerProgressBar: true
      });
    }
  });
}

function editContact(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  modalTitle.textContent = 'Edit Contact';
  contactIdInput.value = contact.id;
  fullNameInput.value = contact.name;
  phoneNumberInput.value = contact.phone;
  emailInput.value = contact.email;
  addressInput.value = contact.address;
  groupInput.value = contact.group;
  notesInput.value = contact.notes;
  isFavoriteInput.checked = contact.isFavorite;
  isEmergencyInput.checked = contact.isEmergency;

  currentPhotoData = contact.photo || null;
  photoPreview.innerHTML = contact.photo
    ? `<img src="${contact.photo}" alt="Preview">`
    : '<i class="fa-solid fa-user"></i>';

  clearAllErrors();
  openModal();
}

function deleteContact(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  Swal.fire({
    icon: 'warning',
    title: 'Are you sure?',
    text: `Do you really want to delete ${contact.name}? This action cannot be undone.`,
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280'
  }).then((result) => {
    if (result.isConfirmed) {
      contacts = contacts.filter(c => c.id !== id);
      saveContacts();
      renderAll();

      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: `${contact.name} has been removed from your contacts.`,
        confirmButtonColor: '#7c3aed',
        timer: 2000,
        timerProgressBar: true
      });
    }
  });
}

function toggleFavorite(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  contact.isFavorite = !contact.isFavorite;
  saveContacts();
  renderAll();
}

function renderContacts(list) {
  contactsList.querySelectorAll('.contact-card').forEach(el => el.remove());

  if (list.length === 0) {
    emptyState.style.display = 'flex';
    return;
  }
  emptyState.style.display = 'none';

  list.forEach(contact => {
    const card = document.createElement('div');
    card.className = 'contact-card';

    const avatarHTML = contact.photo
      ? `<img class="contact-avatar" src="${contact.photo}" alt="${contact.name}">`
      : `<div class="contact-avatar">${getInitials(contact.name)}</div>`;

    card.innerHTML = `
      ${avatarHTML}
      <div class="contact-info">
        <div class="contact-name-row">
          <span class="contact-name">${contact.name}</span>
          ${contact.group ? `<span class="badge badge-group">${contact.group}</span>` : ''}
          ${contact.isFavorite ? `<span class="badge badge-fav">Favorite</span>` : ''}
          ${contact.isEmergency ? `<span class="badge badge-emg">Emergency</span>` : ''}
        </div>
        <div class="contact-detail"><i class="fa-solid fa-phone"></i> ${contact.phone}</div>
        ${contact.email ? `<div class="contact-detail"><i class="fa-solid fa-envelope"></i> ${contact.email}</div>` : ''}
      </div>
      <div class="contact-actions">
        <a class="action-btn action-call" href="tel:${contact.phone}" title="Call"><i class="fa-solid fa-phone"></i></a>
        ${contact.email ? `<a class="action-btn action-email" href="mailto:${contact.email}" title="Email"><i class="fa-solid fa-envelope"></i></a>` : ''}
        <button class="action-btn action-fav ${contact.isFavorite ? 'active' : ''}" title="Toggle Favorite"><i class="fa-solid fa-star"></i></button>
        <button class="action-btn action-edit" title="Edit"><i class="fa-solid fa-pen"></i></button>
        <button class="action-btn action-delete" title="Delete"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
    card.querySelector('.action-fav').addEventListener('click', () => toggleFavorite(contact.id));
    card.querySelector('.action-edit').addEventListener('click', () => editContact(contact.id));
    card.querySelector('.action-delete').addEventListener('click', () => deleteContact(contact.id));

    contactsList.appendChild(card);
  });
}

function renderMiniList(container, emptyMsgEl, list) {
  if (!container) return;
  container.querySelectorAll('.mini-contact').forEach(el => el.remove());

  if (list.length === 0) {
    if (emptyMsgEl) emptyMsgEl.style.display = 'block';
    return;
  }
  if (emptyMsgEl) emptyMsgEl.style.display = 'none';

  list.forEach(contact => {
    const item = document.createElement('div');
    item.className = 'mini-contact';
    item.innerHTML = `
      <div class="mini-avatar">${getInitials(contact.name)}</div> 
      <div class="mini-info"> 
        <div class="mini-name">${contact.name}</div> 
        <div class="mini-phone">${contact.phone}</div> 
      </div> 
      <a class="mini-call" href="tel:${contact.phone}" title="Call"><i class="fa-solid fa-phone"></i></a>`;
    container.appendChild(item);
  });
}

function renderStats() {
  if (totalCount) totalCount.textContent = contacts.length;
  if (favCount) favCount.textContent = contacts.filter(c => c.isFavorite).length;
  if (emgCount) emgCount.textContent = contacts.filter(c => c.isEmergency).length;
  if (contactsSubtitle) {
    contactsSubtitle.textContent = `Manage and organize your ${contacts.length} contacts`;
  }
}

function renderAll() {
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

  const filtered = query
    ? contacts.filter(c =>
        c.name.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query) ||
        (c.email && c.email.toLowerCase().includes(query))
      )
    : contacts;

  renderContacts(filtered);
  renderMiniList(favoritesList, favEmptyMsg, contacts.filter(c => c.isFavorite));
  renderMiniList(emergencyList, emgEmptyMsg, contacts.filter(c => c.isEmergency));
  renderStats();
}

if (searchInput) {
  searchInput.addEventListener('input', renderAll);
}

renderAll();