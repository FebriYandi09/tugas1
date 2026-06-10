(function () {
  var currentPage = document.body ? document.body.dataset.page : "";

  function $(selector) {
    return document.querySelector(selector);
  }

  function formatDate(isoDate) {
    if (!isoDate) {
      return "-";
    }

    var date = new Date(isoDate);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  }

  function getGreeting() {
    var hour = new Date().getHours();

    if (hour < 11) {
      return "Selamat pagi";
    }

    if (hour < 15) {
      return "Selamat siang";
    }

    if (hour < 18) {
      return "Selamat sore";
    }

    return "Selamat malam";
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("sittaUser")) || null;
    } catch (error) {
      return null;
    }
  }

  function setCurrentUser(user) {
    localStorage.setItem("sittaUser", JSON.stringify(user));
  }

  function clearCurrentUser() {
    localStorage.removeItem("sittaUser");
  }

  function createBadge(status) {
    var statusText = String(status || "").toLowerCase();
    var className = "badge badge-process";

    if (statusText.indexOf("perjalanan") !== -1) {
      className = "badge badge-travel";
    } else if (statusText.indexOf("terkirim") !== -1 || statusText.indexOf("selesai") !== -1) {
      className = "badge badge-done";
    }

    return '<span class="' + className + '">' + status + "</span>";
  }

  function getProgressValue(status) {
    var statusText = String(status || "").toLowerCase();

    if (statusText.indexOf("diproses") !== -1) {
      return 35;
    }

    if (statusText.indexOf("perjalanan") !== -1) {
      return 70;
    }

    if (statusText.indexOf("terkirim") !== -1 || statusText.indexOf("selesai") !== -1) {
      return 100;
    }

    return 15;
  }

  function openModal(id) {
    var modal = document.getElementById(id);
    if (modal) {
      modal.classList.add("open");
    }
  }

  function closeModal(id) {
    var modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove("open");
    }
  }

  function initModalActions() {
    document.querySelectorAll("[data-open-modal]").forEach(function (button) {
      button.addEventListener("click", function () {
        openModal(button.dataset.openModal);
      });
    });

    document.querySelectorAll("[data-close-modal]").forEach(function (button) {
      button.addEventListener("click", function () {
        closeModal(button.dataset.closeModal);
      });
    });

    document.querySelectorAll(".modal").forEach(function (modal) {
      modal.addEventListener("click", function (event) {
        if (event.target === modal) {
          modal.classList.remove("open");
        }
      });
    });
  }

  function initLoginPage() {
    initModalActions();

    var loginForm = $("#loginForm");
    if (!loginForm) {
      return;
    }

    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var email = $("#email").value.trim().toLowerCase();
      var password = $("#password").value.trim();
      var user = dataPengguna.find(function (item) {
        return item.email.toLowerCase() === email && item.password === password;
      });

      if (!user) {
        alert("email/password yang anda masukkan salah");
        return;
      }

      setCurrentUser(user);
      window.location.href = "dashboard.html";
    });

  }

  function renderDashboardUser() {
    var user = getCurrentUser();
    var userName = $("#userName");
    var userRole = $("#userRole");
    var greeting = $("#greetingText");

    if (greeting) {
      greeting.textContent = getGreeting() + ", " + (user ? user.nama : "Petugas SITTA") + ".";
    }

    if (userName) {
      userName.textContent = user ? user.nama : "Guest Mode";
    }

    if (userRole) {
      userRole.textContent = user ? user.role + " - " + user.lokasi : "Silakan login untuk pengalaman penuh.";
    }
  }

  function renderDashboardStats() {
    var totalStock = dataBahanAjar.reduce(function (sum, item) {
      return sum + Number(item.stok || 0);
    }, 0);
    var totalOrders = Object.keys(dataTracking).length;
    var delivered = Object.keys(dataTracking).filter(function (key) {
      return String(dataTracking[key].status).toLowerCase().indexOf("terkirim") !== -1;
    }).length;

    var stockCount = $("#stockCount");
    var orderCount = $("#orderCount");
    var deliveredCount = $("#deliveredCount");

    if (stockCount) {
      stockCount.textContent = totalStock.toLocaleString("id-ID");
    }

    if (orderCount) {
      orderCount.textContent = totalOrders;
    }

    if (deliveredCount) {
      deliveredCount.textContent = delivered;
    }
  }

  function renderMonitoringTable() {
    var tableBody = $("#monitoringTable");
    if (!tableBody) {
      return;
    }

    tableBody.innerHTML = Object.keys(dataTracking).map(function (key) {
      var item = dataTracking[key];

      return [
        "<tr>",
        "<td>" + item.nomorDO + "</td>",
        "<td>" + item.nama + "</td>",
        "<td>" + createBadge(item.status) + "</td>",
        "<td>" + item.ekspedisi + "</td>",
        "<td>" + formatDate(item.tanggalKirim) + "</td>",
        "</tr>"
      ].join("");
    }).join("");
  }

  function renderRecapTable() {
    var tableBody = $("#recapTable");
    if (!tableBody) {
      return;
    }

    tableBody.innerHTML = dataBahanAjar.map(function (item) {
      return [
        "<tr>",
        "<td>" + item.kodeBarang + "</td>",
        "<td>" + item.namaBarang + "</td>",
        "<td>" + item.jenisBarang + "</td>",
        "<td>" + item.edisi + "</td>",
        "<td>" + Number(item.stok).toLocaleString("id-ID") + "</td>",
        "</tr>"
      ].join("");
    }).join("");
  }

  function renderHistoryList() {
    var historyTable = $("#historyTable");
    if (!historyTable) {
      return;
    }

    historyTable.innerHTML = Object.keys(dataTracking).map(function (key, index) {
      var item = dataTracking[key];

      return [
        "<tr>",
        "<td>TRX-BA-" + String(index + 1).padStart(3, "0") + "</td>",
        "<td>" + item.nomorDO + "</td>",
        "<td>" + item.nama + "</td>",
        "<td>" + item.total + "</td>",
        "<td>" + createBadge(item.status) + "</td>",
        "</tr>"
      ].join("");
    }).join("");
  }

  function initDashboardPage() {
    renderDashboardUser();
    renderDashboardStats();
    renderMonitoringTable();
    renderRecapTable();
    renderHistoryList();

    var logoutButton = $("#logoutButton");
    if (logoutButton) {
      logoutButton.addEventListener("click", function () {
        clearCurrentUser();
        window.location.href = "index.html";
      });
    }
  }

  function renderTrackingResult(item) {
    var resultBox = $("#trackingResult");
    if (!resultBox) {
      return;
    }

    if (!item) {
      resultBox.innerHTML = [
        '<div class="empty-state">',
        "<h3>Data tidak ditemukan</h3>",
        "<p>Periksa lagi nomor Delivery Order yang dimasukkan. Jangan asal ngetik kayak lagi spam kode redeem.</p>",
        "</div>"
      ].join("");
      return;
    }

    var progress = getProgressValue(item.status);
    var timelineHtml = item.perjalanan.map(function (step) {
      return [
        '<div class="timeline-item">',
        "<strong>" + step.waktu + "</strong>",
        "<span>" + step.keterangan + "</span>",
        "</div>"
      ].join("");
    }).join("");

    resultBox.innerHTML = [
      '<div class="track-card">',
      '<div class="section-heading">',
      "<div>",
      "<h2>Hasil Tracking</h2>",
      "<p>Detail pengiriman bahan ajar berdasarkan nomor DO.</p>",
      "</div>",
      createBadge(item.status),
      "</div>",
      '<div class="detail-list" style="margin-top: 18px;">',
      '<div class="detail-item"><span>Nomor DO</span><strong>' + item.nomorDO + "</strong></div>",
      '<div class="detail-item"><span>Nama Mahasiswa</span><strong>' + item.nama + "</strong></div>",
      '<div class="detail-item"><span>Ekspedisi</span><strong>' + item.ekspedisi + "</strong></div>",
      '<div class="detail-item"><span>Tanggal Kirim</span><strong>' + formatDate(item.tanggalKirim) + "</strong></div>",
      '<div class="detail-item"><span>Jenis Paket</span><strong>' + item.paket + "</strong></div>",
      '<div class="detail-item"><span>Total Pembayaran</span><strong>' + item.total + "</strong></div>",
      "</div>",
      '<div style="margin-top: 22px;">',
      "<strong>Progress Pengiriman</strong>",
      '<div class="progress-shell" style="margin-top: 10px;">',
      '<div class="progress-bar" style="width:' + progress + '%;"></div>',
      "</div>",
      '<p class="muted" style="margin-top: 8px;">Status saat ini: ' + item.status + " (" + progress + "%)</p>",
      "</div>",
      '<div style="margin-top: 22px;">',
      "<strong>Riwayat Perjalanan</strong>",
      '<div class="timeline" style="margin-top: 14px;">' + timelineHtml + "</div>",
      "</div>",
      "</div>"
    ].join("");
  }

  function initTrackingPage() {
    var form = $("#trackingForm");
    if (!form) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var deliveryOrder = $("#deliveryOrder").value.trim();
      renderTrackingResult(dataTracking[deliveryOrder]);
    });
  }

  function renderStockTable() {
    var stockTable = $("#stockTable");

    if (!stockTable) {
      return;
    }

    stockTable.innerHTML = dataBahanAjar.map(function (item, index) {
      return [
        "<tr>",
        "<td>" + (index + 1) + "</td>",
        "<td>",
        '<div class="book-card">',
        '<img src="' + item.cover + '" alt="' + item.namaBarang + '">',
        "<div>",
        "<strong>" + item.namaBarang + "</strong>",
        '<div class="muted">' + item.kodeBarang + "</div>",
        "</div>",
        "</div>",
        "</td>",
        "<td>" + item.kodeLokasi + "</td>",
        "<td>" + item.jenisBarang + "</td>",
        "<td>" + item.edisi + "</td>",
        "<td>" + Number(item.stok).toLocaleString("id-ID") + "</td>",
        "</tr>"
      ].join("");
    }).join("");
  }

  function initStockPage() {
    renderStockTable();

    var stockForm = $("#stockForm");
    if (!stockForm) {
      return;
    }

    stockForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var newItem = {
        kodeLokasi: $("#kodeLokasi").value.trim(),
        kodeBarang: $("#kodeBarang").value.trim().toUpperCase(),
        namaBarang: $("#namaBarang").value.trim(),
        jenisBarang: $("#jenisBarang").value,
        edisi: $("#edisi").value.trim(),
        stok: Number($("#stok").value),
        cover: "img/pengantar_komunikasi.jpg"
      };

      if (!newItem.kodeLokasi || !newItem.kodeBarang || !newItem.namaBarang || !newItem.edisi || !newItem.stok) {
        alert("Semua field stok wajib diisi dulu ya. Validasi itu bukan formalitas, bestie.");
        return;
      }

      dataBahanAjar.push(newItem);
      renderStockTable();
      stockForm.reset();
      alert("Data stok baru berhasil ditambahkan.");
    });
  }

  if (currentPage === "login") {
    initLoginPage();
  }

  if (currentPage === "dashboard") {
    initDashboardPage();
  }

  if (currentPage === "tracking") {
    initTrackingPage();
  }

  if (currentPage === "stok") {
    initStockPage();
  }
})();
