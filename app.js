const STORAGE_KEY = "shoptrack_data_v1";

document.addEventListener("DOMContentLoaded", () => {

    // ================= SELECTOR =================
    const form = document.getElementById("itemForm");
    const itemList = document.getElementById("itemList");
    const cashInput = document.getElementById("cashInput");
    const totalDisplay = document.getElementById("totalDisplay");
    const balanceDisplay = document.getElementById("balanceDisplay");
    const resetBtn = document.getElementById("resetBtn");
    const budgetProgress = document.getElementById("budgetProgress");

    // ================= STATE =================
    let state = {
        cash: 0,
        items: []
    };

    // ================= STORAGE =================
    function saveState() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function loadState() {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            state = JSON.parse(data);
        }
    }

    // ================= FORMAT =================
    function rupiah(num) {
        return "Rp " + Number(num || 0).toLocaleString("id-ID");
    }

    // ================= SUMMARY =================
    function updateSummary() {
        const total = state.items.reduce((sum, item) => {
            return item.completed ? sum + (item.price * item.qty) : sum;
        }, 0);

        const balance = state.cash - total;

        totalDisplay.textContent = rupiah(total);
        balanceDisplay.textContent = rupiah(balance);

        // Update Progress Bar
        if (state.cash > 0) {
            const percentage = Math.max(0, Math.min(100, (balance / state.cash) * 100));
            budgetProgress.style.width = `${percentage}%`;

            // Berubah warna jadi merah jika overbudget
            if (balance < 0) {
                budgetProgress.classList.add('bg-red-500');
                balanceDisplay.classList.add('text-red-400');
            } else {
                budgetProgress.classList.remove('bg-red-500');
                balanceDisplay.classList.remove('text-red-400');
            }
        }
    }

    // ================= RENDER =================
    function renderItems() {
        if (state.items.length === 0) {
            itemList.innerHTML = `<p class="text-center py-10 text-gray-400 italic">Belum ada barang di daftar.</p>`;
        } else {
            itemList.innerHTML = "";
        }

        state.items.forEach((item, i) => {
            const el = document.createElement("div");

            if (item.completed) {
                // Tampilan untuk item yang sudah dibeli
                el.className = "bg-[#DCFCE7] p-5 rounded-xl border border-transparent shadow-none transition-all";
                el.innerHTML = `
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h4 class="text-lg font-bold text-on-surface-variant line-through opacity-70">${item.name}</h4>
                            <p class="text-xs font-medium text-on-surface-variant uppercase tracking-wider">Rencana: ${item.planQty}</p>
                        </div>
                        <div class="bg-white/50 px-3 py-1 rounded-full flex items-center gap-1">
                            <span class="material-symbols-outlined text-[16px] text-green-700" style="font-variation-settings: 'FILL' 1;">verified</span>
                            <span class="text-xs font-bold text-green-800">Selesai</span>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div class="bg-white/40 p-3 rounded-lg">
                            <p class="text-[10px] font-bold text-on-surface-variant uppercase">Harga</p>
                            <p class="font-bold text-on-surface">${rupiah(item.price)}</p>
                        </div>
                        <div class="bg-white/40 p-3 rounded-lg">
                            <p class="text-[10px] font-bold text-on-surface-variant uppercase">Jumlah</p>
                            <p class="font-bold text-on-surface">${item.qty}</p>
                        </div>
                    </div>
                    <button data-del="${i}" class="mt-3 text-xs text-red-600 font-semibold hover:underline">Hapus Riwayat</button>
                `;
            } else {
                // Tampilan untuk item yang masih rencana (Belum Selesai)
                el.className = "bg-white p-5 border border-outline-variant rounded-xl shadow-sm transition-all hover:shadow-md";
                el.innerHTML = `
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h4 class="text-lg font-bold text-on-surface">${item.name}</h4>
                            <p class="text-xs font-bold text-primary uppercase tracking-widest">Rencana: ${item.planQty}</p>
                        </div>
                        <button data-del="${i}" class="text-outline hover:text-error transition-colors">
                            <span class="material-symbols-outlined">delete</span>
                        </button>
                    </div>
                    <div class="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label class="text-[10px] font-bold text-on-surface-variant uppercase block mb-1">Harga Satuan</label>
                            <div class="relative">
                                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-on-surface-variant">Rp</span>
                                <input type="number" placeholder="0" data-price="${i}" 
                                    class="w-full pl-8 pr-3 py-2 border border-outline-variant rounded-lg bg-gray-50 focus:ring-1 focus:ring-primary outline-none text-sm">
                            </div>
                        </div>
                        <div>
                            <label class="text-[10px] font-bold text-on-surface-variant uppercase block mb-1">Jumlah</label>
                            <input type="number" value="${item.planQty}" data-qty="${i}" 
                                class="w-full px-3 py-2 border border-outline-variant rounded-lg bg-gray-50 focus:ring-1 focus:ring-primary outline-none text-sm">
                        </div>
                    </div>
                    <button data-done="${i}" class="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-opacity-80 transition-all flex items-center justify-center gap-2">
                        <span class="material-symbols-outlined text-sm">check_circle</span>
                        Konfirmasi Pembelian
                    </button>
                `;
            }

            itemList.appendChild(el);
        });

        updateSummary();
        saveState();
    }

    // ================= ADD ITEM =================
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const nameInput = document.getElementById("itemName");
        const qtyInput = document.getElementById("itemQty");

        const name = nameInput.value.trim();
        const qty = qtyInput.value;

        if (!name) return;

        state.items.push({
            name,
            planQty: qty || 1, // Menyimpan qty rencana awal
            price: 0,
            qty: 0,
            completed: false
        });

        nameInput.value = "";
        qtyInput.value = "1";
        renderItems();
    });

    // ================= ACTION =================
    itemList.addEventListener("click", (e) => {
        const delBtn = e.target.closest('[data-del]');
        const doneBtn = e.target.closest('[data-done]');

        // DELETE
        if (delBtn) {
            const i = delBtn.dataset.del;
            state.items.splice(i, 1);
            renderItems();
        }

        // DONE
        if (doneBtn) {
            const i = doneBtn.dataset.done;
            const priceVal = document.querySelector(`[data-price="${i}"]`).value;
            const qtyVal = document.querySelector(`[data-qty="${i}"]`).value;

            state.items[i].price = Number(priceVal) || 0;
            state.items[i].qty = Number(qtyVal) || 1;
            state.items[i].completed = true;

            renderItems();
        }
    });

    // ================= RESET =================
    resetBtn.addEventListener("click", () => {
        if (!confirm("Hapus semua daftar belanja Anda?")) return;

        state = { cash: 0, items: [] };
        cashInput.value = "";
        localStorage.removeItem(STORAGE_KEY);
        renderItems();
    });

    // ================= CASH =================
    cashInput.addEventListener("input", (e) => {
        state.cash = Number(e.target.value) || 0;
        updateSummary();
        saveState();
    });

    // ================= INIT =================
    function init() {
        loadState();
        cashInput.value = state.cash || "";
        renderItems();
    }

    init();
});