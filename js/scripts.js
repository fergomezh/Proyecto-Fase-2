// Inicialización de datos del usuario
const USER_DATA = {
  name: "Ash Ketchum",
  pin: "1234",
  account: "0987654321",
  balance: 500.0,
  transactions: [],
};

// Cargar datos desde LocalStorage o inicializar
function initUserData() {
  const stored = localStorage.getItem("pokemonBankUser");
  if (stored) {
    return JSON.parse(stored);
  } else {
    const initial = { ...USER_DATA };
    localStorage.setItem("pokemonBankUser", JSON.stringify(initial));
    return initial;
  }
}

let user = initUserData();

// Login
function login() {
  const userInput = document
    .getElementById("userInput")
    ?.value.trim()
    .toLowerCase();
  const pinInput = document.getElementById("pinInput")?.value.trim();

  if (userInput === "ash" && pinInput === user.pin) {
    Swal.fire({
      title: "¡Acceso concedido!",
      text: `Bienvenido ${user.name}`,
      icon: "success",
      imageUrl: "https://i.ibb.co/Ysrg8LV/pokemon-bank-ok-01.png",
      imageWidth: 100,
      imageAlt: "Login exitoso",
      confirmButtonText: "Entrar",
    }).then(() => {
      window.location.href = "dashboard.html";
    });
  } else {
    Swal.fire({
      title: "Datos incorrectos",
      text: "Usuario o PIN no válidos",
      icon: "error",
      imageUrl: "https://i.ibb.co/N2rdmjtz/pokemon-bank-ok-02.png",
      imageWidth: 100,
      imageAlt: "Error",
      confirmButtonText: "Reintentar",
    });
  }
}

// Permitir login con Enter
document.addEventListener("keyup", function (e) {
  if (e.key === "Enter" && document.getElementById("userInput")) login();
});

// Validación con validate.js
function validateForm(constraints, values) {
  const result = validate(values, constraints);
  if (result) {
    const firstError = Object.values(result)[0][0];
    Swal.fire({
      icon: "warning",
      title: "Error de validación",
      text: firstError,
    });
    return false;
  }
  return true;
}

// Formateador de dinero
function formatMoney(value) {
  return value.toLocaleString("es-SV", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Actualizar saldo en UI
function updateBalanceUI() {
  const balanceEl = document.getElementById("balance-display");
  if (balanceEl) {
    balanceEl.textContent = `Saldo Actual: $${formatMoney(user.balance)}`;
  }
  localStorage.setItem("pokemonBankUser", JSON.stringify(user));
}

// Generar PDF con jsPDF
function generatePDF(type, amount, service = null) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFont("helvetica");
  doc.setFontSize(16);
  doc.text("Pokémon Bank - Comprobante", 105, 20, { align: "center" });

  doc.setFontSize(12);
  doc.text(`Cliente: ${user.name}`, 20, 40);
  doc.text(`Cuenta: ${user.account}`, 20, 50);
  doc.text(`Fecha: ${new Date().toLocaleString("es-SV")}`, 20, 60);

  doc.setFontSize(14);
  doc.text(`Transacción: ${type}`, 20, 80);
  doc.text(`Monto: $${formatMoney(amount)}`, 20, 90);
  if (service) doc.text(`Servicio: ${service}`, 20, 100);

  doc.setFontSize(10);
  doc.text("Gracias por usar Pokémon Bank", 105, 130, { align: "center" });

  doc.save(`comprobante_${type}_${Date.now()}.pdf`);
}

// Agregar transacción
function addTransaction(type, amount, service = null) {
  const transaction = {
    type,
    amount,
    service,
    date: new Date().toISOString().split("T")[0],
    time: new Date().toTimeString().split(" ")[0].slice(0, 5),
  };
  user.transactions.push(transaction);
  localStorage.setItem("pokemonBankUser", JSON.stringify(user));
}

// Cargar historial
function loadHistory() {
  const tbody = document.querySelector("#history-table tbody");
  if (!tbody) return;

  tbody.innerHTML = "";
  user.transactions.forEach((t) => {
    const row = document.createElement("tr");
    const typeText = t.service ? `Pago de Servicio (${t.service})` : t.type;
    row.innerHTML = `
      <td>${typeText}</td>
      <td>$${formatMoney(t.amount)}</td>
      <td>${t.date} ${t.time}</td>
    `;
    tbody.appendChild(row);
  });
}

// Actualizar gráficos
function updateCharts() {
  const deposits = user.transactions.filter(
    (t) => t.type === "Depósito"
  ).length;
  const withdrawals = user.transactions.filter(
    (t) => t.type === "Retiro"
  ).length;
  const services = user.transactions.filter((t) =>
    t.type.includes("Pago")
  ).length;

  const energy = user.transactions.filter(
    (t) => t.service === "Energía Eléctrica"
  ).length;
  const internet = user.transactions.filter(
    (t) => t.service === "Internet"
  ).length;
  const phone = user.transactions.filter(
    (t) => t.service === "Telefonía"
  ).length;
  const water = user.transactions.filter(
    (t) => t.service === "Agua Potable"
  ).length;

  const ctx1 = document.getElementById("transactionChart")?.getContext("2d");
  if (ctx1) {
    new Chart(ctx1, {
      type: "doughnut",
      data: {
        labels: ["Depósito", "Retiro", "Pago de Servicios"],
        datasets: [
          {
            data: [deposits, withdrawals, services],
            backgroundColor: ["#28a745", "#ffc107", "#007bff"],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "top" },
          title: { display: true, text: "Tipos de Transacciones" },
        },
      },
    });
  }

  const ctx2 = document.getElementById("servicePaymentChart")?.getContext("2d");
  if (ctx2) {
    new Chart(ctx2, {
      type: "doughnut",
      data: {
        labels: ["Energía", "Internet", "Telefonía", "Agua"],
        datasets: [
          {
            data: [energy, internet, phone, water],
            backgroundColor: ["#28a745", "#ffc107", "#007bff", "#17a2b8"],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "top" },
          title: { display: true, text: "Pagos por Servicio" },
        },
      },
    });
  }
}

// DOM Loaded
document.addEventListener("DOMContentLoaded", () => {
  user = initUserData();
  updateBalanceUI();
  loadHistory();
  updateCharts();

  // Depósito
  const depositForm = document.getElementById("deposit-form");
  if (depositForm) {
    depositForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const amount = parseFloat(
        document.getElementById("deposit-amount").value
      );

      const constraints = { amount: { numericality: { greaterThan: 0 } } };
      if (!validateForm(constraints, { amount })) return;

      user.balance = parseFloat((user.balance + amount).toFixed(2));
      addTransaction("Depósito", amount);
      updateBalanceUI();
      loadHistory();
      updateCharts();

      Swal.fire({
        title: "¡Depósito exitoso!",
        text: `$${formatMoney(amount)} depositados.`,
        icon: "success",
      }).then(() => generatePDF("Depósito", amount));

      depositForm.reset();
    });
  }

  // Retiro
  const withdrawForm = document.getElementById("withdraw-form");
  if (withdrawForm) {
    withdrawForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const amount = parseFloat(
        document.getElementById("withdraw-amount").value
      );

      const constraints = {
        amount: {
          numericality: { greaterThan: 0, lessThanOrEqualTo: user.balance },
        },
      };
      if (!validateForm(constraints, { amount })) return;

      Swal.fire({
        title: "Confirmar retiro",
        text: `¿Retirar $${formatMoney(amount)}?`,
        icon: "question",
        showCancelButton: true,
      }).then((result) => {
        if (result.isConfirmed) {
          user.balance = parseFloat((user.balance - amount).toFixed(2));
          addTransaction("Retiro", amount);
          updateBalanceUI();
          loadHistory();
          updateCharts();

          const code = Math.floor(100000 + Math.random() * 900000);
          Swal.fire({
            title: "Retiro exitoso",
            html: `Código ATM: <strong>${code}</strong><br><small>Válido 30 min</small>`,
            icon: "success",
          }).then(() => generatePDF("Retiro", amount));
        }
      });
    });
  }

  // Pago de Servicios
  const serviceForm = document.getElementById("service-form");
  if (serviceForm) {
    serviceForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const serviceType = document.getElementById("service-type");
      const service = serviceType.options[serviceType.selectedIndex].text;
      const amount = parseFloat(
        document.getElementById("payment-amount").value
      );

      const constraints = {
        amount: {
          numericality: { greaterThan: 0, lessThanOrEqualTo: user.balance },
        },
        service: { presence: true },
      };
      if (!validateForm(constraints, { amount, service: serviceType.value }))
        return;

      user.balance = parseFloat((user.balance - amount).toFixed(2));
      addTransaction("Pago de Servicio", amount, service);
      updateBalanceUI();
      loadHistory();
      updateCharts();

      Swal.fire({
        title: "¡Pago exitoso!",
        text: `${service}: $${formatMoney(amount)}`,
        icon: "success",
      }).then(() => generatePDF("Pago de Servicio", amount, service));

      serviceForm.reset();
    });
  }
});
