var STORAGE_KEY = "phonebook_contacts";

var allContacts = [];
var editingId = null;

var keralaContacts = [
  { id: 1, name: "Arun Kumar M", phone: "9847123456", email: "arun.kumar@gmail.com" },
  { id: 2, name: "Sreeja Nair", phone: "9995678432", email: "sreeja.nair@gmail.com" },
  { id: 3, name: "Vishnu Prasad", phone: "8943210567", email: "vishnu.p@yahoo.com" },
  { id: 4, name: "Divya Menon", phone: "9562345678", email: "divya.menon@gmail.com" },
  { id: 5, name: "Sanjay Krishnan", phone: "9745612340", email: "sanjay.k@outlook.com" },
  { id: 6, name: "Akhila Suresh", phone: "8921345670", email: "akhila.s@gmail.com" },
  { id: 7, name: "Rahul Mohan", phone: "9847654321", email: "rahul.mohan@gmail.com" },
  { id: 8, name: "Anupama Pillai", phone: "9745123890", email: "anupama.p@gmail.com" },
  { id: 9, name: "Jithin Raj", phone: "8907654123", email: "jithin.raj@gmail.com" },
  { id: 10, name: "Meera Chandran", phone: "9562109876", email: "meera.c@yahoo.com" }
];

window.onload = function () {
  loadContacts();
};

function loadContacts() {
  document.getElementById("loading").style.display = "block";
  document.getElementById("empty-state").style.display = "none";

  var stored = localStorage.getItem(STORAGE_KEY);

  if (stored) {
    allContacts = JSON.parse(stored);
    document.getElementById("loading").style.display = "none";
    renderContacts(allContacts);
  } else {
    fetch("https://jsonplaceholder.typicode.com/users")
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Network error.");
        }
        return response.json();
      })
      .then(function () {
        allContacts = keralaContacts;
        saveToStorage();
        document.getElementById("loading").style.display = "none";
        renderContacts(allContacts);
      })
      .catch(function () {
        allContacts = keralaContacts;
        saveToStorage();
        document.getElementById("loading").style.display = "none";
        renderContacts(allContacts);
      });
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allContacts));
}

function renderContacts(contacts) {
  var list = document.getElementById("contact-list");
  var emptyState = document.getElementById("empty-state");
  var countEl = document.getElementById("contact-count");

  list.innerHTML = "";
  countEl.textContent = contacts.length;

  if (contacts.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  contacts.forEach(function (contact) {
    var li = document.createElement("li");
    li.className = "contact-item";
    li.innerHTML =
      '<div class="avatar">' + contact.name.charAt(0) + "</div>" +
      '<div class="contact-info">' +
        '<div class="contact-name">' + contact.name + "</div>" +
        '<div class="contact-phone">' + contact.phone + "</div>" +
        '<div class="contact-email">' + contact.email + "</div>" +
      "</div>" +
      '<div class="contact-actions">' +
        '<button class="icon-btn edit-btn" onclick="editContact(' + contact.id + ')">✏️</button>' +
        '<button class="icon-btn delete-btn" onclick="deleteContact(' + contact.id + ')">🗑️</button>' +
      "</div>";
    list.appendChild(li);
  });
}

function saveContact() {
  var name = document.getElementById("contact-name").value.trim();
  var phone = document.getElementById("contact-phone").value.trim();
  var email = document.getElementById("contact-email").value.trim();
  var errorEl = document.getElementById("form-error");

  errorEl.style.display = "none";

  if (!name) {
    showError("Name is required.");
    return;
  }

  if (!phone) {
    showError("Phone number is required.");
    return;
  }

  if (!/^\d{7,15}$/.test(phone.replace(/[\s\-\+\(\)]/g, ""))) {
    showError("Please enter a valid phone number.");
    return;
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("Please enter a valid email address.");
    return;
  }

  if (editingId !== null) {
    allContacts = allContacts.map(function (c) {
      if (c.id === editingId) {
        return { id: c.id, name: name, phone: phone, email: email };
      }
      return c;
    });
    saveToStorage();
    renderContacts(allContacts);
    clearForm();
    showToast("Contact updated!");
  } else {
    var newContact = {
      id: Date.now(),
      name: name,
      phone: phone,
      email: email
    };
    allContacts.unshift(newContact);
    saveToStorage();
    renderContacts(allContacts);
    clearForm();
    showToast("Contact added!");
  }
}

function editContact(id) {
  var contact = allContacts.find(function (c) {
    return c.id === id;
  });

  if (!contact) return;

  editingId = id;
  document.getElementById("contact-name").value = contact.name;
  document.getElementById("contact-phone").value = contact.phone;
  document.getElementById("contact-email").value = contact.email;
  document.getElementById("form-heading").textContent = "Edit Contact";
  document.getElementById("save-btn").textContent = "Update Contact";
  document.getElementById("cancel-btn").style.display = "inline-block";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteContact(id) {
  allContacts = allContacts.filter(function (c) {
    return c.id !== id;
  });
  saveToStorage();
  renderContacts(allContacts);
  showToast("Contact deleted.");
}

function searchContacts() {
  var query = document.getElementById("search-input").value.trim().toLowerCase();

  if (!query) {
    renderContacts(allContacts);
    return;
  }

  var results = allContacts.filter(function (contact) {
    return (
      contact.name.toLowerCase().includes(query) ||
      contact.phone.includes(query)
    );
  });

  renderContacts(results);
}

function cancelEdit() {
  clearForm();
}

function clearForm() {
  document.getElementById("contact-name").value = "";
  document.getElementById("contact-phone").value = "";
  document.getElementById("contact-email").value = "";
  document.getElementById("form-error").style.display = "none";
  document.getElementById("form-heading").textContent = "Add New Contact";
  document.getElementById("save-btn").textContent = "Add Contact";
  document.getElementById("cancel-btn").style.display = "none";
  editingId = null;
}

function showError(message) {
  var errorEl = document.getElementById("form-error");
  errorEl.textContent = message;
  errorEl.style.display = "block";
}

function showToast(message) {
  var toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(function () {
    toast.classList.remove("show");
  }, 2800);
}
