
// SIPADU ASN v3 PRO main.js
document.addEventListener('DOMContentLoaded', () => {
  const splash = document.getElementById('splash');
  const login = document.getElementById('login');
  const app = document.getElementById('app');
  const loginForm = document.getElementById('loginForm');
  const demoBtn = document.getElementById('demoBtn');
  const year = document.getElementById('year');
  const toastContainer = document.getElementById('toastContainer');
  const notifBell = document.getElementById('notifBell');
  year.textContent = new Date().getFullYear();

  // embedded modules fallback
  const embedded = {
    dashboard: `<div class="module card">
  <h3>Ringkasan</h3>
  <div class="grid">
    <div class="stat">Total Pegawai <div class="big" id="statTotal">0</div></div>
    <div class="stat">Akan KGB <div class="big" id="statKgb">0</div></div>
    <div class="stat">Mendekati Pensiun <div class="big" id="statPensiun">0</div></div>
  </div>

  <div class="charts">
    <div class="chart-card">
      <h4>Distribusi Pangkat</h4>
      <canvas id="chartPangkat" height="140"></canvas>
    </div>
    <div class="chart-card">
      <h4>Distribusi Jabatan</h4>
      <canvas id="chartJabatan" height="140"></canvas>
    </div>
  </div>

  <h4>Notifikasi & Pengingat (30 hari)</h4>
  <div id="notifList" class="notifs"></div>
</div>`,
    pegawai: `<div class="module card">
  <h3>Data Pegawai</h3>
  <form id="pegawaiForm" class="form-grid" autocomplete="off">
    <input id="nama" placeholder="Nama" required />
    <input id="nip" placeholder="NIP" required />
    <input id="tglLahir" type="date" />
    <input id="jabatan" placeholder="Jabatan" />
    <input id="pangkat" placeholder="Pangkat" />
    <input id="tmtPangkat" type="date" />
    <input id="tmtKgb" type="date" />
    <input id="noTelepon" placeholder="No. Telepon" />
    <input type="hidden" id="editingIndex" value="-1"/>
    <div class="form-actions" style="grid-column:1 / -1">
      <button type="submit" class="primary">Simpan</button>
      <button type="button" id="resetForm" class="ghost">Reset</button>
    </div>
  </form>
  <div class="table-wrap">
    <table><thead><tr><th>No</th><th>Nama</th><th>NIP</th><th>Jabatan</th><th>Pangkat</th><th>TMT Pangkat</th><th>TMT KGB</th><th>Aksi</th></tr></thead>
    <tbody id="pegawaiTabel"></tbody></table>
  </div>
</div>`,
    pengingat: `<div class="module card">
  <h3>Pengingat</h3>
  <form id="reminderForm" class="form-grid" autocomplete="off">
    <input id="remTitle" placeholder="Judul pengingat" required />
    <input id="remDate" type="date" required />
    <input id="remNip" placeholder="NIP (opsional)" />
    <input id="remPhone" placeholder="No. WA (opsional)" />
    <div class="form-actions" style="grid-column:1 / -1">
      <button type="submit" class="primary">Tambah Pengingat</button>
      <button type="button" id="resetRem" class="ghost">Reset</button>
    </div>
  </form>
  <ul id="reminderList"></ul>
</div>`,
    pangkat: `<div class="module card">
  <h3>Kenaikan Pangkat</h3>
  <div class="table-wrap"><table><thead><tr><th>No</th><th>Nama</th><th>Pangkat Lama</th><th>Pangkat Baru</th><th>TMT</th></tr></thead><tbody id="pangkatTabel"></tbody></table></div>
</div>`,
    kgb: `<div class="module card">
  <h3>Kenaikan Gaji Berkala (KGB)</h3>
  <div class="table-wrap"><table><thead><tr><th>No</th><th>Nama</th><th>TMT Lama</th><th>TMT Baru</th></tr></thead><tbody id="kgbTabel"></tbody></table></div>
</div>`,
    pensiun: `<div class="module card">
  <h3>Daftar Pensiun</h3>
  <div class="table-wrap"><table><thead><tr><th>No</th><th>Nama</th><th>NIP</th><th>Tgl Lahir</th><th>Usia</th><th>Status</th></tr></thead><tbody id="pensiunTabel"></tbody></table></div>
</div>`,
    pengaturan: `<div class="module card">
  <h3>Pengaturan</h3>
  <div class="controls">
    <button id="exportBtn" class="primary">Ekspor Excel</button>
    <button id="importBtn" class="ghost">Impor Excel</button>
    <input id="importExcel" type="file" accept=".xlsx,.xls" style="display:none"/>
    <button id="clearData" class="danger">Hapus Semua Data</button>
  </div>
</div>`
  };

  // sample data
  let pegawaiList = JSON.parse(localStorage.getItem('sipadu_pegawai')||'null');
  if(!Array.isArray(pegawaiList)){
    pegawaiList = [
      {nama:'Siti Rahma',nip:'198507082012121001',tglLahir:'1985-07-08',jabatan:'Staf Administrasi',pangkat:'Penata Muda',tmtPangkat:'2024-06-01',tmtKgb:'2025-06-01',noTelepon:'081234567890'},
      {nama:'Budi Santoso',nip:'197512152010011002',tglLahir:'1975-12-15',jabatan:'Kepala Seksi',pangkat:'Pembina',tmtPangkat:'2023-09-01',tmtKgb:'2024-09-01',noTelepon:'081298765432'},
      {nama:'Ayu Pratiwi',nip:'199002202018022003',tglLahir:'1990-02-20',jabatan:'Staf Teknis',pangkat:'Penata',tmtPangkat:'2022-03-01',tmtKgb:'2023-03-01',noTelepon:'082112345678'}
    ];
    localStorage.setItem('sipadu_pegawai', JSON.stringify(pegawaiList));
  }

  // reminders storage
  let reminders = JSON.parse(localStorage.getItem('sipadu_reminders')||'null');
  if(!Array.isArray(reminders)) reminders = [];

  // theme
  const savedTheme = localStorage.getItem('sipadu_theme') || 'dark';
  if(savedTheme === 'light') document.body.classList.add('light');

  // splash -> login
  setTimeout(()=>{ splash.classList.add('hidden'); login.classList.remove('hidden'); }, 1000);

  demoBtn && demoBtn.addEventListener('click', ()=>{ document.getElementById('username').value='admin'; document.getElementById('password').value='demo'; });

  loginForm && loginForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value.trim();
    if(u === 'admin' && p === '12345'){ localStorage.setItem('sipadu_auth','true'); login.classList.add('hidden'); app.classList.remove('hidden'); initApp(); }
    else alert('Login gagal — gunakan admin / 12345');
  });

  if(localStorage.getItem('sipadu_auth')==='true'){ splash.classList.add('hidden'); login.classList.add('hidden'); app.classList.remove('hidden'); initApp(); }

  function initApp(){
    setupNav();
    loadModule('dashboard');
    renderAll();
    // run reminder check on load
    checkRemindersAndNotify();
  }

  function setupNav(){
    document.querySelectorAll('.nav-btn').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        loadModule(btn.dataset.module);
      });
    });
    document.getElementById('logoutBtn').addEventListener('click', ()=>{ localStorage.removeItem('sipadu_auth'); location.reload(); });
    const toggleTheme = document.getElementById('toggleTheme');
    toggleTheme && toggleTheme.addEventListener('click', ()=>{
      document.body.classList.toggle('light');
      const theme = document.body.classList.contains('light') ? 'light' : 'dark';
      localStorage.setItem('sipadu_theme', theme);
    });
    notifBell && notifBell.addEventListener('click', ()=>{ loadModule('dashboard'); });
  }

  function loadModule(name){
    const pageTitle = document.getElementById('pageTitle');
    const pageSubtitle = document.getElementById('pageSubtitle');
    pageTitle.textContent = capitalize(name);
    pageSubtitle.textContent = 'Memuat '+name;
    fetch('modules/'+name+'.html').then(r=>{ if(!r.ok) throw new Error('not ok'); return r.text(); }).then(html=>{
      document.getElementById('content').innerHTML = html; afterLoad(name);
    }).catch(err=>{
      document.getElementById('content').innerHTML = embedded[name] || '<div class="card">Modul tidak tersedia.</div>'; afterLoad(name);
    });
  }

  function afterLoad(name){
    if(name === 'pegawai') initPegawai();
    if(name === 'dashboard') { renderAll(); initCharts(); }
    if(name === 'pengingat') initReminders();
    if(name === 'pangkat') renderPangkat();
    if(name === 'kgb') renderKgb();
    if(name === 'pensiun') renderPensiun();
    if(name === 'pengaturan') initSettings();
  }

  // ----- Pegawai CRUD -----
  function initPegawai(){
    const form = document.getElementById('pegawaiForm');
    const table = document.getElementById('pegawaiTabel');
    const reset = document.getElementById('resetForm');
    const editingIndex = document.getElementById('editingIndex');
    function save(){ localStorage.setItem('sipadu_pegawai', JSON.stringify(pegawaiList)); renderTable(); renderAll(); }

    form && form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const obj = {
        nama: document.getElementById('nama').value.trim(),
        nip: document.getElementById('nip').value.trim(),
        tglLahir: document.getElementById('tglLahir').value,
        jabatan: document.getElementById('jabatan').value.trim(),
        pangkat: document.getElementById('pangkat').value.trim(),
        tmtPangkat: document.getElementById('tmtPangkat').value,
        tmtKgb: document.getElementById('tmtKgb').value,
        noTelepon: document.getElementById('noTelepon').value.trim()
      };
      if(!obj.nama||!obj.nip){ alert('Nama & NIP wajib'); return; }
      const idx = parseInt(editingIndex.value||'-1',10);
      if(idx>=0){ pegawaiList[idx]=obj; editingIndex.value='-1'; } else pegawaiList.push(obj);
      save(); form.reset();
    });
    reset && reset.addEventListener('click', ()=>{ form.reset(); editingIndex.value='-1'; });

    function renderTable(){
      table.innerHTML='';
      pegawaiList.forEach((p,i)=>{
        const tr=document.createElement('tr');
        tr.innerHTML = `<td>${i+1}</td><td>${escapeHtml(p.nama)}</td><td>${escapeHtml(p.nip)}</td><td>${escapeHtml(p.jabatan)}</td><td>${escapeHtml(p.pangkat)}</td><td>${p.tmtPangkat||'-'}</td><td>${p.tmtKgb||'-'}</td><td>
        <button class="edit-btn" data-i="${i}">Edit</button> <button class="del-btn" data-i="${i}">Hapus</button> <button class="wa-btn" data-phone="${p.noTelepon}" data-name="${escapeHtml(p.nama)}">Kirim WA</button></td>`;
        table.appendChild(tr);
      });
      if(pegawaiList.length===0) table.innerHTML = '<tr><td colspan="8">Tidak ada data.</td></tr>';
    }

    document.addEventListener('click', (e)=>{
      const t=e.target;
      if(t.classList.contains('edit-btn')){
        const i=parseInt(t.dataset.i,10); const p=pegawaiList[i]; if(!p) return;
        document.getElementById('nama').value=p.nama; document.getElementById('nip').value=p.nip; document.getElementById('tglLahir').value=p.tglLahir||'';
        document.getElementById('jabatan').value=p.jabatan||''; document.getElementById('pangkat').value=p.pangkat||''; document.getElementById('tmtPangkat').value=p.tmtPangkat||'';
        document.getElementById('tmtKgb').value=p.tmtKgb||''; document.getElementById('noTelepon').value=p.noTelepon||''; editingIndex.value=i;
      } else if(t.classList.contains('del-btn')){
        const i=parseInt(t.dataset.i,10); if(!confirm('Hapus data?')) return; pegawaiList.splice(i,1); localStorage.setItem('sipadu_pegawai', JSON.stringify(pegawaiList)); renderTable(); renderAll();
      } else if(t.classList.contains('wa-btn')){
        const phone=t.dataset.phone||''; const name=t.dataset.name||''; sendWhatsApp(phone,name,'Ini pengingat singkat dari SIPADU ASN untuk Anda.');
      }
    });

    renderTable();
  }

  // ----- Reminders -----
  function initReminders(){
    const form = document.getElementById('reminderForm');
    const list = document.getElementById('reminderList');
    const reset = document.getElementById('resetRem');

    function saveRem(){ localStorage.setItem('sipadu_reminders', JSON.stringify(reminders)); renderList(); checkRemindersAndNotify(); }

    form && form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const title=document.getElementById('remTitle').value.trim();
      const date=document.getElementById('remDate').value;
      const nip=document.getElementById('remNip').value.trim();
      const phone=document.getElementById('remPhone').value.trim();
      if(!title||!date){ alert('Judul & tanggal wajib'); return; }
      reminders.push({id:Date.now(),title,date,nip,phone,created:new Date().toISOString()});
      saveRem(); form.reset();
      toast('Pengingat ditambahkan');
    });
    reset && reset.addEventListener('click', ()=>{ form.reset(); });

    function renderList(){
      list.innerHTML='';
      if(reminders.length===0) list.innerHTML='<li>Tidak ada pengingat.</li>';
      reminders.slice().reverse().forEach(r=>{
        const li=document.createElement('li');
        const right = `<div><button class="wa-rem" data-id="${r.id}" data-phone="${r.phone}" data-title="${escapeHtml(r.title)}" data-date="${r.date}">Kirim WA</button>
        <button class="del-rem" data-id="${r.id}">Hapus</button></div>`;
        li.innerHTML = `<div><strong>${escapeHtml(r.title)}</strong><div>${r.date}${r.nip?(' • NIP: '+escapeHtml(r.nip)):''}</div></div>${right}`;
        list.appendChild(li);
      });
    }

    document.addEventListener('click', (e)=>{
      const t=e.target;
      if(t.classList.contains('del-rem')){
        const id=Number(t.dataset.id); reminders = reminders.filter(r=>r.id!==id); saveRem(); toast('Pengingat dihapus');
      } else if(t.classList.contains('wa-rem')){
        const phone=t.dataset.phone; const title=t.dataset.title; const date=t.dataset.date;
        sendWhatsApp(phone,'',`Hai, ini pengingat: ${title} pada ${date}.`);
      }
    });

    renderList();
  }

  // ----- Notifications & Toasts -----
  function toast(msg, timeout=6000){
    const el = document.createElement('div'); el.className='toast'; el.textContent=msg;
    toastContainer.appendChild(el);
    setTimeout(()=> el.remove(), timeout);
  }

  function checkRemindersAndNotify(){
    const now = new Date();
    // check per pegawai tmtPangkat, tmtKgb, birthday, and user reminders for within 30 days
    const notifList = [];
    // reminders by user
    reminders.forEach(r=>{
      const d = new Date(r.date);
      const diff = Math.ceil((d - now)/(1000*60*60*24));
      if(diff>=0 && diff<=30){
        notifList.push({type:'Pengingat',title:r.title,date:r.date,phone:r.phone});
        toast(`🔔 Pengingat: ${r.title} pada ${r.date}`);
      }
    });
    // pegawai events
    pegawaiList.forEach(p=>{
      if(p.tmtKgb){
        const d = new Date(p.tmtKgb); const diff = Math.ceil((d - now)/(1000*60*60*24));
        if(diff>=0 && diff<=30) { notifList.push({type:'KGB',title:p.nama,date:p.tmtKgb,phone:p.noTelepon}); toast(`💰 ${p.nama} akan KGB dalam ${diff} hari (${p.tmtKgb})`); }
      }
      if(p.tmtPangkat){
        const d = new Date(p.tmtPangkat); const diff = Math.ceil((d - now)/(1000*60*60*24));
        if(diff>=0 && diff<=30) { notifList.push({type:'Pangkat',title:p.nama,date:p.tmtPangkat,phone:p.noTelepon}); toast(`📈 ${p.nama} akan naik pangkat pada ${p.tmtPangkat}`); }
      }
      if(p.tglLahir){
        const birth = new Date(p.tglLahir); const md = p.tglLahir.slice(5,10); const today = now.toISOString().slice(5,10);
        if(md === today){ notifList.push({type:'Ultah',title:p.nama,date:p.tglLahir,phone:p.noTelepon}); toast(`🎂 ${p.nama} ulang tahun hari ini!`); }
      }
    });
    // render notifList into dashboard if present
    const notifContainer = document.getElementById('notifList');
    if(notifContainer){
      notifContainer.innerHTML = '';
      notifList.forEach(n=>{
        const div=document.createElement('div'); div.className='notif'; div.innerHTML = `<div><strong>${escapeHtml(n.type)}:</strong> ${escapeHtml(n.title)} • ${n.date}</div>
        <div style="margin-top:6px"><button class="wa-btn" data-phone="${n.phone||''}" data-name="${escapeHtml(n.title)}">Kirim WA</button></div>`;
        notifContainer.appendChild(div);
      });
      if(notifList.length===0) notifContainer.innerHTML = '<div class="notif">Tidak ada notifikasi dalam 30 hari.</div>';
    }
  }

  // ----- Charts -----
  let chartPangkat=null, chartJabatan=null;
  function initCharts(){
    const ctxP = document.getElementById('chartPangkat');
    const ctxJ = document.getElementById('chartJabatan');
    if(ctxP){
      const data = aggregateBy('pangkat');
      chartPangkat = new Chart(ctxP, {type:'bar',data:{labels:data.labels, datasets:[{label:'Jumlah',data:data.values}]}, options:{responsive:true, plugins:{legend:{display:false}}}});
    }
    if(ctxJ){
      const data = aggregateBy('jabatan');
      chartJabatan = new Chart(ctxJ, {type:'bar',data:{labels:data.labels, datasets:[{label:'Jumlah',data:data.values}]}, options:{responsive:true, plugins:{legend:{display:false}}}});
    }
  }

  function updateCharts(){
    if(chartPangkat){ const d=aggregateBy('pangkat'); chartPangkat.data.labels=d.labels; chartPangkat.data.datasets[0].data=d.values; chartPangkat.update(); }
    if(chartJabatan){ const d=aggregateBy('jabatan'); chartJabatan.data.labels=d.labels; chartJabatan.data.datasets[0].data=d.values; chartJabatan.update(); }
  }

  function aggregateBy(field){
    const map={}; pegawaiList.forEach(p=>{ const key = (p[field]||'Tidak diisi'); map[key] = (map[key]||0) + 1; });
    const labels = Object.keys(map); const values = labels.map(l=>map[l]);
    return {labels, values};
  }

  // ----- Rendering views for pangkat/kgb/pensiun -----
  function renderPangkat(){ const tb=document.getElementById('pangkatTabel'); tb.innerHTML=''; pegawaiList.forEach((p,i)=>{ const prev = i>0?pegawaiList[i-1].pangkat:'-'; tb.innerHTML += `<tr><td>${i+1}</td><td>${escapeHtml(p.nama)}</td><td>${escapeHtml(prev)}</td><td>${escapeHtml(p.pangkat)}</td><td>${p.tmtPangkat||'-'}</td></tr>`; }); if(pegawaiList.length===0) tb.innerHTML='<tr><td colspan="5">Tidak ada data.</td></tr>'; }
  function renderKgb(){ const tb=document.getElementById('kgbTabel'); tb.innerHTML=''; pegawaiList.forEach((p,i)=>{ tb.innerHTML += `<tr><td>${i+1}</td><td>${escapeHtml(p.nama)}</td><td>${p.tmtKgb||'-'}</td><td>${p.tmtKgb||'-'}</td></tr>`; }); if(pegawaiList.length===0) tb.innerHTML='<tr><td colspan="4">Tidak ada data.</td></tr>'; }
  function renderPensiun(){ const tb=document.getElementById('pensiunTabel'); tb.innerHTML=''; const now=new Date(); pegawaiList.forEach((p,i)=>{ if(!p.tglLahir) return; const b=new Date(p.tglLahir); let usia = now.getFullYear()-b.getFullYear(); if(now.getMonth()<b.getMonth() || (now.getMonth()===b.getMonth() && now.getDate()<b.getDate())) usia--; if(usia>=58) tb.innerHTML += `<tr><td>${i+1}</td><td>${escapeHtml(p.nama)}</td><td>${escapeHtml(p.nip)}</td><td>${p.tglLahir}</td><td>${usia}</td><td>${usia>=60?'Pensiun':'Mendekati'}</td></tr>`; }); if(tb.innerHTML==='') tb.innerHTML='<tr><td colspan="6">Tidak ada data.</td></tr>'; }

  // ----- Settings -----
  function initSettings(){
    const exportBtn = document.getElementById('exportBtn');
    const importBtn = document.getElementById('importBtn');
    const importExcel = document.getElementById('importExcel');
    const clearBtn = document.getElementById('clearData');
    exportBtn && exportBtn.addEventListener('click', ()=>{
      try{ const ws = XLSX.utils.json_to_sheet(pegawaiList); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Data Pegawai'); XLSX.writeFile(wb,'Data_Pegawai.xlsx'); } catch(e){ alert('Gagal ekspor: '+e.message); }
    });
    importBtn && importBtn.addEventListener('click', ()=> importExcel.click());
    importExcel && importExcel.addEventListener('change', (ev)=>{
      const file = ev.target.files[0]; if(!file) return; const reader=new FileReader(); reader.onload = function(e){ try{ const data = new Uint8Array(e.target.result); const wb = XLSX.read(data,{type:'array'}); const sheet = wb.Sheets[wb.SheetNames[0]]; const json = XLSX.utils.sheet_to_json(sheet); json.forEach(row=>{ if(row.NIP || row.nip){ pegawaiList.push({nama:row.Nama||row.nama||'', nip:row.NIP||row.nip||'', tglLahir:row['Tanggal Lahir']||'', jabatan:row.Jabatan||'', pangkat:row.Pangkat||'', tmtPangkat:row['TMT Pangkat']||'', tmtKgb:row['TMT KGB']||'', noTelepon:row['NoTelepon']||''}); } }); localStorage.setItem('sipadu_pegawai', JSON.stringify(pegawaiList)); toast('Impor selesai'); }catch(err){ alert('Error impor: '+err.message); } };
      reader.readAsArrayBuffer(file);
    });
    clearBtn && clearBtn.addEventListener('click', ()=>{ if(confirm('Hapus semua data?')){ localStorage.removeItem('sipadu_pegawai'); localStorage.removeItem('sipadu_reminders'); pegawaiList=[]; reminders=[]; localStorage.setItem('sipadu_pegawai', JSON.stringify(pegawaiList)); localStorage.setItem('sipadu_reminders', JSON.stringify(reminders)); toast('Data dihapus'); loadModule('dashboard'); } });
  }

  // ----- Utilities -----
  function sendWhatsApp(phone,name,customMsg){
    let num = (phone||'').replace(/\D/g,'');
    if(!num){ return alert('Nomor belum tersedia'); }
    if(!num.startsWith('62')){ if(num.startsWith('0')) num = '62'+num.slice(1); else num = '62'+num; }
    const text = encodeURIComponent(customMsg || `Halo ${name}, ini pengingat dari SIPADU ASN.`);
    const url = `https://wa.me/${num}?text=${text}`;
    window.open(url,'_blank');
  }

  function toast(msg,timeout=6000){ if(!toastContainer) return; const el=document.createElement('div'); el.className='toast'; el.innerHTML=msg; toastContainer.appendChild(el); setTimeout(()=>el.remove(), timeout); }

  function escapeHtml(s){ if(!s && s !== 0) return ''; return String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
  function capitalize(s){ return s.charAt(0).toUpperCase()+s.slice(1); }

  // initial render helpers
  function renderAll(){ const totalEl=document.getElementById('statTotal'); if(totalEl) totalEl.textContent=pegawaiList.length; updateCharts(); checkRemindersAndNotify(); }
  function updateCharts(){ try{ if(window.Chart){ const p=aggregateBy('pangkat'); const j=aggregateBy('jabatan'); if(window.chartPangkatInstance){ window.chartPangkatInstance.data.labels=p.labels; window.chartPangkatInstance.data.datasets[0].data=p.values; window.chartPangkatInstance.update(); } if(window.chartJabatanInstance){ window.chartJabatanInstance.data.labels=j.labels; window.chartJabatanInstance.data.datasets[0].data=j.values; window.chartJabatanInstance.update(); } } }catch(e){console.warn(e);} }

  // check reminders periodically
  function checkRemindersAndNotify(){
    // combine reminders + auto events
    const now=new Date(); const list=[];
    reminders.forEach(r=>{ const d=new Date(r.date); const diff=Math.ceil((d-now)/(1000*60*60*24)); if(diff>=0 && diff<=30) list.push({type:'Pengingat',title:r.title,date:r.date,phone:r.phone}); });
    pegawaiList.forEach(p=>{ if(p.tmtKgb){ const d=new Date(p.tmtKgb); const diff=Math.ceil((d-now)/(1000*60*60*24)); if(diff>=0 && diff<=30) list.push({type:'KGB',title:p.nama,date:p.tmtKgb,phone:p.noTelepon}); } if(p.tmtPangkat){ const d=new Date(p.tmtPangkat); const diff=Math.ceil((d-now)/(1000*60*60*24)); if(diff>=0 && diff<=30) list.push({type:'Pangkat',title:p.nama,date:p.tmtPangkat,phone:p.noTelepon}); } if(p.tglLahir){ const md=p.tglLahir.slice(5,10); const today=new Date().toISOString().slice(5,10); if(md===today) list.push({type:'Ultah',title:p.nama,date:p.tglLahir,phone:p.noTelepon}); } });
    // show toast for each (limit 5)
    list.slice(0,5).forEach(item=>{ toast(`${item.type}: ${item.title} • ${item.date}`); });
    // update dashboard notifList if present
    const notifEl=document.getElementById('notifList'); if(notifEl){ notifEl.innerHTML=''; if(list.length===0) notifEl.innerHTML='<div class="notif">Tidak ada notifikasi dalam 30 hari.</div>'; list.forEach(n=>{ const div=document.createElement('div'); div.className='notif'; div.innerHTML=`<div><strong>${escapeHtml(n.type)}</strong> • ${escapeHtml(n.title)} • ${n.date}</div><div style="margin-top:6px"><button class="wa-btn" data-phone="${n.phone||''}" data-name="${escapeHtml(n.title)}">Kirim WA</button></div>`; notifEl.appendChild(div); }); }
    // attach click handlers for wa buttons globally
    document.querySelectorAll('.wa-btn').forEach(b=>{ b.removeEventListener('click', waClick); b.addEventListener('click', waClick); });
    // schedule next check in 5 minutes
    setTimeout(checkRemindersAndNotify, 5*60*1000);
  }

  function waClick(e){ const b=e.currentTarget; const phone=b.dataset.phone; const name=b.dataset.name; const msg = `Halo ${name}, ini pengingat dari SIPADU ASN — mohon cek jadwal Anda.`; sendWhatsApp(phone,name,msg); }

  // chart aggregator
  function aggregateBy(field){ const map={}; pegawaiList.forEach(p=>{ const key=(p[field]||'Tidak diisi'); map[key]=(map[key]||0)+1; }); const labels=Object.keys(map); const values=labels.map(l=>map[l]); return {labels,values}; }

  // init charts when dashboard loaded (afterLoad calls initCharts)
  function initCharts(){ try{ const pctx=document.getElementById('chartPangkat'); const jctx=document.getElementById('chartJabatan'); if(pctx){ const d=aggregateBy('pangkat'); window.chartPangkatInstance = new Chart(pctx,{type:'bar',data:{labels:d.labels,datasets:[{label:'Jumlah',data:d.values,backgroundColor:'rgba(11,122,120,0.8)'}]},options:{responsive:true}}); } if(jctx){ const d2=aggregateBy('jabatan'); window.chartJabatanInstance = new Chart(jctx,{type:'bar',data:{labels:d2.labels,datasets:[{label:'Jumlah',data:d2.values,backgroundColor:'rgba(14,154,152,0.8)'}]},options:{responsive:true}}); } }catch(e){console.warn(e);} }

});
