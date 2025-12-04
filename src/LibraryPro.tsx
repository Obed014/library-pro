import React, { useState, useEffect, useRef } from 'react';
import { Book, Users, Scan, Mail, Settings, Printer, Download, Upload, Plus, Search, X, Check, Edit2, Trash2, AlertCircle, Calendar, BarChart3, BookOpen, CreditCard, Clock, DollarSign, FileSpreadsheet, Filter, Lock, Key, Shield, Save, RefreshCw } from 'lucide-react';

export default function LibraryPro() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  const [settings, setSettings] = useState({
    libraryName: 'Bibliothèque Municipale',
    logo: '',
    loanDays: 14,
    maxLoansPerMember: 3,
    lateFeePerDay: 5,
    currency: 'HTG',
    emailEnabled: true,
    autoEmailReminders: true,
    adminPassword: 'admin123'
  });
  
  const [scanInput, setScanInput] = useState('');
  const [showModal, setShowModal] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const scanRef = useRef(null);

  const [memberForm, setMemberForm] = useState({
    name: '', email: '', phone: '', address: '', dateOfBirth: '', idNumber: '', photo: ''
  });

  const [bookForm, setBookForm] = useState({
    title: '', author: '', isbn: '', year: '', category: '', publisher: '', shelf: '', copies: 1, description: ''
  });

  const categories = ['Fiction', 'Science', 'Histoire', 'Biographie', 'Enfants', 'Religion', 'Technologie', 'Art', 'Cuisine', 'Autre'];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setMembers(JSON.parse(localStorage.getItem('lib_members') || '[]'));
    setBooks(JSON.parse(localStorage.getItem('lib_books') || '[]'));
    setLoans(JSON.parse(localStorage.getItem('lib_loans') || '[]'));
    const savedSettings = localStorage.getItem('lib_settings');
    if (savedSettings) setSettings(JSON.parse(savedSettings));
  };

  const saveData = (membersData, booksData, loansData) => {
    localStorage.setItem('lib_members', JSON.stringify(membersData));
    localStorage.setItem('lib_books', JSON.stringify(booksData));
    localStorage.setItem('lib_loans', JSON.stringify(loansData));
    setMembers(membersData);
    setBooks(booksData);
    setLoans(loansData);
  };

  const handleAdminLogin = () => {
    if (adminPassword === settings.adminPassword) {
      setIsAdmin(true);
      setShowAdminLogin(false);
      setAdminPassword('');
      alert('✅ Connexion admin réussie');
    } else {
      alert('❌ Mot de passe incorrect');
      setAdminPassword('');
    }
  };

  const generateCode = (type, id) => `${type}-${String(id).padStart(6, '0')}`;

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'member') setMemberForm({...memberForm, photo: reader.result});
        else if (type === 'logo') {
          const newSettings = {...settings, logo: reader.result};
          setSettings(newSettings);
          localStorage.setItem('lib_settings', JSON.stringify(newSettings));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const addMember = () => {
    if (!memberForm.name || !memberForm.email) {
      alert('Nom et email obligatoires');
      return;
    }
    const id = Date.now();
    const newMember = {
      id,
      ...memberForm,
      memberCode: generateCode('MBR', id),
      joinDate: new Date().toISOString(),
      status: 'active'
    };
    const updated = [...members, newMember];
    saveData(updated, books, loans);
    setMemberForm({ name: '', email: '', phone: '', address: '', dateOfBirth: '', idNumber: '', photo: '' });
    setShowModal(null);
    alert('✅ Membre ajouté avec succès!');
  };

  const updateMember = () => {
    if (!editingItem.name || !editingItem.email) {
      alert('Nom et email obligatoires');
      return;
    }
    const updated = members.map(m => m.id === editingItem.id ? editingItem : m);
    saveData(updated, books, loans);
    setEditingItem(null);
    setShowModal(null);
    alert('✅ Membre modifié avec succès!');
  };

  const deleteMember = (id) => {
    const memberLoans = loans.filter(l => l.memberId === id && !l.returned);
    if (memberLoans.length > 0) {
      alert('❌ Impossible de supprimer: Ce membre a des emprunts en cours');
      return;
    }
    if (window.confirm('⚠️ Êtes-vous sûr de vouloir supprimer ce membre ?')) {
      const updated = members.filter(m => m.id !== id);
      saveData(updated, books, loans);
      alert('✅ Membre supprimé');
    }
  };

  const addBook = () => {
    if (!bookForm.title || !bookForm.author) {
      alert('Titre et auteur obligatoires');
      return;
    }
    const id = Date.now();
    const newBook = {
      id,
      ...bookForm,
      barcode: bookForm.isbn || generateCode('BOOK', id),
      copies: parseInt(bookForm.copies) || 1,
      available: parseInt(bookForm.copies) || 1,
      addedDate: new Date().toISOString()
    };
    const updated = [...books, newBook];
    saveData(members, updated, loans);
    setBookForm({ title: '', author: '', isbn: '', year: '', category: '', publisher: '', shelf: '', copies: 1, description: '' });
    setShowModal(null);
    alert('✅ Livre ajouté avec succès!');
  };

  const updateBook = () => {
    if (!editingItem.title || !editingItem.author) {
      alert('Titre et auteur obligatoires');
      return;
    }
    const updated = books.map(b => b.id === editingItem.id ? editingItem : b);
    saveData(members, updated, loans);
    setEditingItem(null);
    setShowModal(null);
    alert('✅ Livre modifié avec succès!');
  };

  const deleteBook = (id) => {
    const bookLoans = loans.filter(l => l.bookId === id && !l.returned);
    if (bookLoans.length > 0) {
      alert('❌ Impossible de supprimer: Ce livre est actuellement emprunté');
      return;
    }
    if (window.confirm('⚠️ Êtes-vous sûr de vouloir supprimer ce livre ?')) {
      const updated = books.filter(b => b.id !== id);
      saveData(members, updated, loans);
      alert('✅ Livre supprimé');
    }
  };

  const createLoan = (bookId, memberId) => {
    const book = books.find(b => b.id === bookId);
    const member = members.find(m => m.id === memberId);
    
    if (!book || book.available === 0) {
      alert('❌ Livre non disponible');
      return;
    }

    const memberLoans = loans.filter(l => l.memberId === memberId && !l.returned).length;
    if (memberLoans >= settings.maxLoansPerMember) {
      alert(`❌ Limite de ${settings.maxLoansPerMember} emprunts atteinte`);
      return;
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + settings.loanDays);

    const loan = {
      id: Date.now(),
      bookId,
      memberId,
      loanDate: new Date().toISOString(),
      dueDate: dueDate.toISOString(),
      returned: false
    };

    const updatedBooks = books.map(b => b.id === bookId ? {...b, available: b.available - 1} : b);
    const updatedLoans = [...loans, loan];
    saveData(members, updatedBooks, updatedLoans);

    alert(`✅ Prêt effectué!\n📚 ${book.title}\n👤 ${member.name}\n📅 Retour: ${dueDate.toLocaleDateString('fr-FR')}`);
    setShowModal(null);
  };

  const returnLoan = (loanId) => {
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return;

    const book = books.find(b => b.id === loan.bookId);
    const daysLate = Math.max(0, Math.ceil((new Date() - new Date(loan.dueDate)) / (1000 * 60 * 60 * 24)));
    const lateFee = daysLate * settings.lateFeePerDay;

    const updatedLoans = loans.map(l => 
      l.id === loanId ? {...l, returned: true, returnDate: new Date().toISOString(), daysLate, lateFee} : l
    );
    const updatedBooks = books.map(b => b.id === loan.bookId ? {...b, available: b.available + 1} : b);
    saveData(members, updatedBooks, updatedLoans);

    alert(lateFee > 0 
      ? `✅ Retour effectué!\n⚠️ ${daysLate} jour(s) de retard\n💰 Pénalité: ${lateFee} ${settings.currency}` 
      : '✅ Retour effectué à temps!');
  };

  const handleScan = (e) => {
    if (e.key === 'Enter' && scanInput.trim()) {
      const code = scanInput.trim().toUpperCase();
      
      if (code.startsWith('MBR-')) {
        const memberId = parseInt(code.split('-')[1]);
        const member = members.find(m => m.id === memberId);
        if (member) {
          setSelectedMember(member);
          alert(`✅ Membre: ${member.name}`);
        } else {
          alert('❌ Membre non trouvé');
        }
      } else if (code.startsWith('BOOK-') || /^\d{13}$/.test(code) || /^978/.test(code)) {
        let book = books.find(b => b.barcode === code || b.isbn === code);
        if (book) {
          if (selectedMember) {
            createLoan(book.id, selectedMember.id);
            setSelectedMember(null);
          } else {
            setSelectedBook(book);
            alert(`✅ Livre: ${book.title}\n📊 Disponible: ${book.available}/${book.copies}`);
          }
        } else {
          alert('❌ Livre non trouvé');
        }
      }
      setScanInput('');
    }
  };

  const exportToExcel = () => {
    let csv = 'Type,ID,Nom/Titre,Email/Auteur,Téléphone/ISBN,Statut/Disponibilité,Date\n';
    
    members.forEach(m => {
      csv += `Membre,${m.memberCode},"${m.name}","${m.email}",${m.phone || ''},${m.status},${new Date(m.joinDate).toLocaleDateString('fr-FR')}\n`;
    });
    
    books.forEach(b => {
      csv += `Livre,${b.barcode},"${b.title}","${b.author}",${b.isbn || ''},${b.available}/${b.copies},${new Date(b.addedDate).toLocaleDateString('fr-FR')}\n`;
    });
    
    loans.filter(l => !l.returned).forEach(l => {
      const book = books.find(b => b.id === l.bookId);
      const member = members.find(m => m.id === l.memberId);
      csv += `Prêt,${l.id},"${book?.title}","${member?.name}",${new Date(l.dueDate).toLocaleDateString('fr-FR')},En cours,${new Date(l.loanDate).toLocaleDateString('fr-FR')}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bibliotheque-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importFromExcel = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          // Simplistic CSV parser for demonstration (needs robust implementation for production)
          const csv = e.target.result;
          const lines = csv.split('\n').slice(1).filter(l => l.trim());
          
          let importedMembers = [...members];
          let importedBooks = [...books];
          
          lines.forEach(line => {
            const [type, id, nameTitle, emailAuthor, phoneISBN] = line.split(',');
            if (type === 'Membre' && !importedMembers.find(m => m.id === parseInt(id.split('-')[1]))) {
              importedMembers.push({
                id: parseInt(id.split('-')[1]),
                memberCode: id,
                name: nameTitle.replace(/"/g, ''),
                email: emailAuthor.replace(/"/g, ''),
                phone: phoneISBN
                // Other fields would need to be in the CSV for full import
              });
            } else if (type === 'Livre' && !importedBooks.find(b => b.barcode === id)) {
              importedBooks.push({
                id: Date.now(),
                barcode: id.replace(/"/g, ''),
                title: nameTitle.replace(/"/g, ''),
                author: emailAuthor.replace(/"/g, ''),
                isbn: phoneISBN,
                copies: 1, available: 1
                // Other fields would need to be in the CSV for full import
              });
            }
          });

          if (window.confirm('⚠️ Importer ces données ? Cela ajoutera les nouveaux éléments.')) {
             saveData(importedMembers, importedBooks, loans);
             alert('✅ Import réussi!');
          }
        } catch (err) {
          alert('❌ Erreur lors de l\'import: ' + err.message);
        }
      };
      reader.readAsText(file);
    }
  };

  const printMemberCard = (member) => {
    const w = window.open('', '', 'width=800,height=600');
    w.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Carte Membre - ${member.name}</title>
        <style>
          body { font-family: Arial; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #f5f5f5; }
          .card { width: 420px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
          .header { background: rgba(255,255,255,0.15); padding: 20px; text-align: center; display: flex; align-items: center; justify-content: center; gap: 15px; }
          .logo { width: 60px; height: 60px; border-radius: 50%; background: white; padding: 5px; object-fit: cover; }
          .title { color: white; font-size: 24px; font-weight: bold; margin: 0; }
          .body { padding: 30px; }
          .photo-qr { display: flex; gap: 20px; margin-bottom: 25px; align-items: center; }
          .photo { width: 110px; height: 110px; border-radius: 50%; background: white; border: 4px solid white; object-fit: cover; display: flex; align-items: center; justify-content: center; font-size: 50px; }
          .qr { background: white; padding: 12px; border-radius: 12px; flex: 1; text-align: center; }
          .qr img { width: 110px; height: 110px; }
          .info { background: rgba(255,255,255,0.2); padding: 20px; border-radius: 12px; color: white; }
          .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 8px; }
          .info-row:last-child { margin-bottom: 0; border-bottom: none; padding-bottom: 0; }
          .label { font-weight: bold; font-size: 14px; }
          .value { font-size: 14px; }
          @media print { body { background: none; } .card { box-shadow: none; } }
        </style>
        <script src="https://cdn.rawgit.com/davidshimjs/qrcodejs/gh-pages/qrcode.min.js"></script>
        <script>
          window.onload = function() {
            new QRCode(document.getElementById("qrcode"), "${member.memberCode}");
          }
        </script>
      </head>
      <body>
        <div class="card">
          <div class="header">
            ${settings.logo ? `<img src="${settings.logo}" class="logo" />` : ''}
            <h1 class="title">${settings.libraryName}</h1>
          </div>
          <div class="body">
            <div class="photo-qr">
              <div class="photo">
                ${member.photo ? `<img src="${member.photo}" class="w-full h-full object-cover" />` : '👤'}
              </div>
              <div class="qr">
                <div id="qrcode"></div>
                <div style="font-size: 10px; margin-top: 5px; font-weight: bold;">${member.memberCode}</div>
              </div>
            </div>
            <div class="info">
              <div class="info-row">
                <span class="label">Membre:</span>
                <span class="value">${member.name}</span>
              </div>
              <div class="info-row">
                <span class="label">Email:</span>
                <span class="value">${member.email}</span>
              </div>
              <div class="info-row">
                <span class="label">Date d'adhésion:</span>
                <span class="value">${new Date(member.joinDate).toLocaleDateString('fr-FR')}</span>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `);
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  const getStats = () => {
    const activeLoans = loans.filter(l => !l.returned);
    const overdueLoans = activeLoans.filter(l => new Date(l.dueDate) < new Date());
    const totalBooks = books.reduce((sum, b) => sum + b.copies, 0);
    const availableBooks = books.reduce((sum, b) => sum + b.available, 0);

    return {
      totalMembers: members.length,
      totalBooks,
      availableBooks,
      activeLoans: activeLoans.length,
      overdueLoans: overdueLoans.length,
      totalLoansMade: loans.length
    };
  };

  const exportData = () => {
    const data = { members, books, loans, settings, exportDate: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bibliotheque-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          if (window.confirm('⚠️ Importer ces données ? Cela remplacera toutes les données actuelles.')) {
            saveData(data.members || [], data.books || [], data.loans || []);
            if (data.settings) {
              setSettings(data.settings);
              localStorage.setItem('lib_settings', JSON.stringify(data.settings));
            }
            alert('✅ Import réussi!');
          }
        } catch {
          alert('❌ Fichier invalide');
        }
      };
      reader.readAsText(file);
    }
  };
  
  const getMemberLoans = (memberId) => {
    return loans.filter(l => l.memberId === memberId && !l.returned).map(loan => ({
      ...loan,
      book: books.find(b => b.id === loan.bookId)
    }));
  };

  const stats = getStats();
  
  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.memberCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const booksByCategory = books.reduce((acc, book) => {
    acc[book.category] = (acc[book.category] || 0) + book.copies;
    return acc;
  }, {});

  const filteredBooks = books.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      b.author.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (b.barcode && b.barcode.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesCategory = categoryFilter === 'all' || b.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const overdueLoans = loans.filter(l => !l.returned && new Date(l.dueDate) < new Date()).map(loan => ({
    ...loan,
    book: books.find(b => b.id === loan.bookId),
    member: members.find(m => m.id === loan.memberId)
  }));

  const tabs = [
    { label: 'Tableau de bord', icon: BarChart3, value: 'dashboard' },
    { label: 'Membres', icon: Users, value: 'members' },
    { label: 'Livres', icon: Book, value: 'books' },
    { label: 'Prêts', icon: BookOpen, value: 'loans' },
    { label: 'Paramètres', icon: Settings, value: 'settings' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white p-6 shadow-xl flex flex-col justify-between fixed h-full">
        <div>
          <h1 className="text-3xl font-extrabold text-indigo-600 mb-8 flex items-center gap-2">
            {settings.logo && <img src={settings.logo} className="w-8 h-8 rounded-full" />}
            {settings.libraryName.substring(0, 15)}...
          </h1>
          <nav className="space-y-2">
            {tabs.map(tab => (
              <button
                key={tab.value}
                onClick={() => { setActiveTab(tab.value); setSearchTerm(''); }}
                className={`w-full text-left flex items-center gap-3 p-3 rounded-xl font-semibold transition-colors ${
                  activeTab === tab.value ? 'bg-indigo-500 text-white shadow-md' : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="mt-8 pt-4 border-t border-gray-100 space-y-3">
          <div className="relative">
            <Scan className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              ref={scanRef}
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              onKeyPress={handleScan}
              placeholder="Scanner Code (ISBN/Membre)"
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
            />
          </div>
          {isAdmin ? (
            <div className="px-4 py-2 bg-indigo-50 text-indigo-800 rounded-lg flex items-center gap-2 font-semibold text-sm">
              <Shield className="w-4 h-4" /> Admin
            </div>
          ) : (
            <button
              onClick={() => setShowAdminLogin(true)}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2"
            >
              <Lock className="w-4 h-4" /> Admin
            </button>
          )}
          <button
            onClick={exportToExcel}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" /> Excel
          </button>
          <label className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> CSV
            <input type="file" accept=".csv" onChange={importFromExcel} className="hidden" />
          </label>
          <button
            onClick={exportData}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Backup
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 ml-64">
        <header className="mb-8 flex justify-between items-center">
          <h2 className="text-3xl font-bold text-gray-800">
            {tabs.find(t => t.value === activeTab)?.label}
          </h2>
          <span className="text-lg text-gray-600">
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </header>

        {/* Admin Login Modal */}
        {showAdminLogin && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Key className="w-6 h-6" /> Connexion Admin
                </h3>
                <button onClick={() => {setShowAdminLogin(false); setAdminPassword('');}} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <input
                type="password"
                value={(() => adminPassword)()}
                onChange={(e) => setAdminPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                placeholder="Mot de passe admin"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg mb-4 focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
              <button
                onClick={handleAdminLogin}
                className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
              >
                Se connecter
              </button>
            </div>
          </div>
        )}

        {/* Add Member Modal */}
        {showModal === 'addMember' && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full my-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Nouveau Membre</h3>
                <button onClick={() => setShowModal(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Nom complet *</label>
                    <input
                      type="text"
                      value={(() => memberForm.name)()}
                      onChange={(e) => setMemberForm({...memberForm, name: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="Jean Dupont"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      value={(() => memberForm.email)()}
                      onChange={(e) => setMemberForm({...memberForm, email: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="jean@email.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Téléphone</label>
                    <input
                      type="tel"
                      value={(() => memberForm.phone)()}
                      onChange={(e) => setMemberForm({...memberForm, phone: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="+509 1234 5678"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Date de naissance</label>
                    <input
                      type="date"
                      value={(() => memberForm.dateOfBirth)()}
                      onChange={(e) => setMemberForm({...memberForm, dateOfBirth: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Numéro d'identité</label>
                    <input
                      type="text"
                      value={(() => memberForm.idNumber)()}
                      onChange={(e) => setMemberForm({...memberForm, idNumber: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="CIN/NIF"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Photo</label>
                    <label className="flex items-center justify-center px-4 py-2 bg-gray-100 border-2 border-gray-200 rounded-lg hover:bg-gray-200 cursor-pointer">
                      <Upload className="w-4 h-4 mr-2" />
                      Télécharger
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'member')} className="hidden" />
                    </label>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Adresse complète</label>
                  <textarea
                    value={(() => memberForm.address)()}
                    onChange={(e) => setMemberForm({...memberForm, address: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    rows="3"
                    placeholder="123 Rue Example, Ville"
                  />
                </div>
                
                {memberForm.photo && (
                  <div className="flex justify-center">
                    <img src={memberForm.photo} className="w-32 h-32 rounded-full object-cover border-4 border-indigo-600" />
                  </div>
                )}
              </div>
              
              <div className="flex gap-4 mt-6">
                <button
                  onClick={addMember}
                  className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
                >
                  ✓ Enregistrer
                </button>
                <button
                  onClick={() => setShowModal(null)}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Member Modal */}
        {showModal === 'editMember' && editingItem && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full my-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Modifier Membre</h3>
                <button onClick={() => {setShowModal(null); setEditingItem(null);}} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Nom complet *</label>
                    <input
                      type="text"
                      value={(() => editingItem.name)()}
                      onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      value={(() => editingItem.email)()}
                      onChange={(e) => setEditingItem({...editingItem, email: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Téléphone</label>
                    <input
                      type="tel"
                      value={(() => editingItem.phone || '')()}
                      onChange={(e) => setEditingItem({...editingItem, phone: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Date de naissance</label>
                    <input
                      type="date"
                      value={(() => editingItem.dateOfBirth || '')()}
                      onChange={(e) => setEditingItem({...editingItem, dateOfBirth: e.target.value})}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Adresse</label>
                  <textarea
                    value={(() => editingItem.address || '')()}
                    onChange={(e) => setEditingItem({...editingItem, address: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    rows="3"
                  />
                </div>
              </div>
              
              <div className="flex gap-4 mt-6">
                <button
                  onClick={updateMember}
                  className="flex-1 px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 font-semibold"
                >
                  ✓ Sauvegarder
                </button>
                <button
                  onClick={() => {setShowModal(null); setEditingItem(null);}}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Book Modal */}
        {showModal === 'addBook' && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full my-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Nouveau Livre</h3>
                <button onClick={() => setShowModal(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Titre *</label>
                  <input
                    type="text"
                    value={(() => bookForm.title)()}
                    onChange={(e) => setBookForm({...bookForm, title: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Le titre du livre"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Auteur *</label>
                  <input
                    type="text"
                    value={(() => bookForm.author)()}
                    onChange={(e) => setBookForm({...bookForm, author: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nom de l'auteur"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">ISBN (Code-Barres)</label>
                  <input
                    type="text"
                    value={(() => bookForm.isbn)()}
                    onChange={(e) => setBookForm({...bookForm, isbn: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="978XXXXXXXXXX (scannable)"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Année</label>
                  <input
                    type="text"
                    value={(() => bookForm.year)()}
                    onChange={(e) => setBookForm({...bookForm, year: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="2024"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Catégorie *</label>
                  <select
                    value={(() => bookForm.category)()}
                    onChange={(e) => setBookForm({...bookForm, category: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Sélectionner...</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Éditeur</label>
                  <input
                    type="text"
                    value={(() => bookForm.publisher)()}
                    onChange={(e) => setBookForm({...bookForm, publisher: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nom de l'éditeur"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Cote</label>
                  <input
                    type="text"
                    value={(() => bookForm.shelf)()}
                    onChange={(e) => setBookForm({...bookForm, shelf: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="A-12, B-05, etc."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre d'exemplaires</label>
                  <input
                    type="number"
                    value={(() => bookForm.copies)()}
                    onChange={(e) => setBookForm({...bookForm, copies: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    min="1"
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea
                    value={(() => bookForm.description)()}
                    onChange={(e) => setBookForm({...bookForm, description: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    rows="3"
                    placeholder="Résumé ou description du livre"
                  />
                </div>
              </div>
              
              <div className="flex gap-4 mt-6">
                <button
                  onClick={addBook}
                  className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
                >
                  ✓ Enregistrer
                </button>
                <button
                  onClick={() => setShowModal(null)}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Book Modal */}
        {showModal === 'editBook' && editingItem && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full my-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Modifier Livre</h3>
                <button onClick={() => {setShowModal(null); setEditingItem(null);}} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Titre *</label>
                  <input
                    type="text"
                    value={(() => editingItem.title)()}
                    onChange={(e) => setEditingItem({...editingItem, title: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Auteur *</label>
                  <input
                    type="text"
                    value={(() => editingItem.author)()}
                    onChange={(e) => setEditingItem({...editingItem, author: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Catégorie</label>
                  <select
                    value={(() => editingItem.category || '')()}
                    onChange={(e) => setEditingItem({...editingItem, category: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Sélectionner...</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Cote</label>
                  <input
                    type="text"
                    value={(() => editingItem.shelf || '')()}
                    onChange={(e) => setEditingItem({...editingItem, shelf: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Exemplaires</label>
                  <input
                    type="number"
                    value={(() => editingItem.copies)()}
                    onChange={(e) => setEditingItem({...editingItem, copies: parseInt(e.target.value), available: Math.min(editingItem.available, parseInt(e.target.value))})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    min="1"
                  />
                </div>
              </div>
              
              <div className="flex gap-4 mt-6">
                <button
                  onClick={updateBook}
                  className="flex-1 px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 font-semibold"
                >
                  ✓ Sauvegarder
                </button>
                <button
                  onClick={() => {setShowModal(null); setEditingItem(null);}}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loan Book Modal */}
        {showModal === 'loanBook' && selectedBook && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Prêter un Livre</h3>
                <button onClick={() => {setShowModal(null); setSelectedBook(null);}} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="mb-6">
                <div className="p-4 bg-indigo-50 rounded-lg border-2 border-indigo-200">
                  <h4 className="font-bold text-gray-800">{selectedBook.title}</h4>
                  <p className="text-gray-600">par {selectedBook.author}</p>
                  <p className="text-sm text-gray-500 mt-2">Disponible: {selectedBook.available}/{selectedBook.copies}</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sélectionner un membre</label>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      createLoan(selectedBook.id, parseInt(e.target.value));
                      setSelectedBook(null);
                    }
                  }}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-lg"
                >
                  <option value="">-- Choisir un membre --</option>
                  {members.map(m => {
                    const memberLoans = getMemberLoans(m.id);
                    const canLoan = memberLoans.length < settings.maxLoansPerMember;
                    return (
                      <option key={m.id} value={m.id} disabled={!canLoan}>
                        {m.name} {!canLoan ? '(Limite atteinte)' : `(${memberLoans.length}/${settings.maxLoansPerMember})`}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Member Details Modal */}
        {showModal === 'memberDetails' && selectedMember && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-3xl w-full max-h-screen overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Détails du Membre</h3>
                <button onClick={() => {setShowModal(null); setSelectedMember(null);}} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="flex gap-6 mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                  {selectedMember.photo ? (
                    <img src={selectedMember.photo} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">👤</div>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-gray-800 mb-2">{selectedMember.name}</h4>
                  <div className="space-y-1 text-gray-600">
                    <p>📧 {selectedMember.email}</p>
                    {selectedMember.phone && <p>📞 {selectedMember.phone}</p>}
                    {selectedMember.address && <p>📍 {selectedMember.address}</p>}
                    {selectedMember.dateOfBirth && <p>🎂 {selectedMember.dateOfBirth}</p>}
                    {selectedMember.idNumber && <p>🆔 {selectedMember.idNumber}</p>}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-mono">
                      {selectedMember.memberCode}
                    </span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      Membre depuis {new Date(selectedMember.joinDate).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-bold text-lg text-gray-800 mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Emprunts en cours ({getMemberLoans(selectedMember.id).length}/{settings.maxLoansPerMember})
                </h4>
                {getMemberLoans(selectedMember.id).length > 0 ? (
                  <div className="space-y-2">
                    {getMemberLoans(selectedMember.id).map(loan => {
                      const daysUntilDue = Math.ceil((new Date(loan.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
                      const isOverdue = daysUntilDue < 0;
                      return (
                        <div key={loan.id} className={`p-4 rounded-lg border-2 ${isOverdue ? 'bg-red-50 border-red-300' : 'bg-gray-50 border-gray-200'}`}>
                          <div className="flex justify-between items-start">
                            <div>
                              <h5 className="font-semibold text-gray-800">{loan.book?.title}</h5>
                              <p className="text-sm text-gray-600">
                                Retour prévu: {new Date(loan.dueDate).toLocaleDateString('fr-FR')}
                              </p>
                              {isOverdue && (
                                <p className="text-sm text-red-600 font-semibold mt-1">
                                  ⚠️ Retard de {Math.abs(daysUntilDue)} jour(s) - Pénalité: {Math.abs(daysUntilDue) * settings.lateFeePerDay} {settings.currency}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => {
                                returnLoan(loan.id);
                                setSelectedMember({...selectedMember});
                              }}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                            >
                              <Check className="w-4 h-4" />
                              Retourner
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">Aucun emprunt en cours</p>
                )}
              </div>

              <div className="mb-6">
                <h4 className="font-bold text-lg text-gray-800 mb-3">Faire un nouveau prêt</h4>
                {getMemberLoans(selectedMember.id).length >= settings.maxLoansPerMember ? (
                  <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg text-red-700">
                    ⚠️ Ce membre a atteint la limite de {settings.maxLoansPerMember} emprunts simultanés
                  </div>
                ) : books.filter(b => b.available > 0).length > 0 ? (
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        createLoan(parseInt(e.target.value), selectedMember.id);
                        setSelectedMember({...selectedMember});
                        e.target.value = '';
                      }
                    }}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-lg"
                  >
                    <option value="">-- Sélectionner un livre --</option>
                    {books.filter(b => b.available > 0).map(b => (
                      <option key={b.id} value={b.id}>
                        {b.title} - {b.author} (Dispo: {b.available})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-gray-500 text-center py-4">Aucun livre disponible</p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => printMemberCard(selectedMember)}
                  className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center gap-2 font-semibold"
                >
                  <Printer className="w-5 h-5" /> Imprimer Carte
                </button>
                <button
                  onClick={() => { setEditingItem(selectedMember); setShowModal('editMember'); setSelectedMember(null); }}
                  className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 flex items-center gap-2 font-semibold"
                >
                  <Edit2 className="w-5 h-5" /> Modifier
                </button>
                <button
                  onClick={() => { deleteMember(selectedMember.id); setShowModal(null); setSelectedMember(null); }}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2 font-semibold"
                >
                  <Trash2 className="w-5 h-5" /> Supprimer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
                <Users className="w-12 h-12 mb-4 opacity-80" />
                <div className="text-4xl font-bold mb-2">{stats.totalMembers}</div>
                <div className="text-blue-100">Membres actifs</div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-xl">
                <Book className="w-12 h-12 mb-4 opacity-80" />
                <div className="text-4xl font-bold mb-2">{stats.totalBooks}</div>
                <div className="text-green-100">Livres total</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
                <BookOpen className="w-12 h-12 mb-4 opacity-80" />
                <div className="text-4xl font-bold mb-2">{stats.activeLoans}</div>
                <div className="text-purple-100">Prêts en cours</div>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-xl">
              <h3 className="text-xl font-bold mb-4">📊 Livres par Catégorie</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {categories.map(cat => (
                  <div key={cat} className="p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
                    <div className="text-2xl font-bold text-indigo-600">{booksByCategory[cat] || 0}</div>
                    <div className="text-sm text-gray-600">{cat}</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 shadow-xl">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <AlertCircle className="w-6 h-6 text-red-600" /> Retards ({stats.overdueLoans})
                </h3>
                {overdueLoans.length > 0 ? (
                  <ul className="space-y-3">
                    {overdueLoans.slice(0, 5).map(loan => (
                      <li key={loan.id} className="p-3 bg-red-50 border border-red-300 rounded-lg">
                        <p className="font-semibold text-gray-800">{loan.book?.title} </p>
                        <p className="text-sm text-red-700">Membre: {loan.member?.name}</p>
                        <p className="text-xs text-red-600">Retard de {Math.abs(Math.ceil((new Date() - new Date(loan.dueDate)) / (1000 * 60 * 60 * 24)))} jour(s)</p>
                      </li>
                    ))}
                    {overdueLoans.length > 5 && (
                      <p className="text-sm text-gray-500 mt-2">... et {overdueLoans.length - 5} autres</p>
                    )}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-center py-4">Aucun prêt en retard 🎉</p>
                )}
              </div>
              
              <div className="bg-white rounded-2xl p-6 shadow-xl">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <CreditCard className="w-6 h-6 text-indigo-600" /> Top Membres (Emprunts)
                </h3>
                {members.length > 0 ? (
                  <ul className="space-y-3">
                    {members.map(m => ({...m, loanCount: loans.filter(l => l.memberId === m.id && !l.returned).length}))
                      .sort((a, b) => b.loanCount - a.loanCount)
                      .slice(0, 5)
                      .map(member => (
                        <li key={member.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <p className="font-semibold text-gray-800">{member.name}</p>
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-semibold">{member.loanCount} prêts</span>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-center py-4">Aucun membre enregistré</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Members Tab */}
        {activeTab === 'members' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-800">Liste des Membres ({members.length})</h3>
              <button
                onClick={() => setShowModal('addMember')}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold"
              >
                <Plus className="w-5 h-5" /> Nouveau Membre
              </button>
            </div>
            
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechercher un membre..."
                  className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="grid gap-4">
              {filteredMembers.map(member => {
                const memberLoans = getMemberLoans(member.id);
                return (
                  <div key={member.id} className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                        {member.photo ? (
                          <img src={member.photo} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-3xl">👤</div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800">{member.name}</h3>
                        <p className="text-gray-600">📧 {member.email}</p>
                        {member.phone && <p className="text-gray-600">📞 {member.phone}</p>}
                        <div className="flex gap-2 mt-2">
                          <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-mono">
                            {member.memberCode}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            memberLoans.length >= settings.maxLoansPerMember ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {memberLoans.length}/{settings.maxLoansPerMember} emprunts
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => printMemberCard(member)}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
                        >
                          <Printer className="w-4 h-4" /> Carte
                        </button>
                        <button
                          onClick={() => { setSelectedMember(member); setShowModal('memberDetails'); }}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                        >
                          <BookOpen className="w-4 h-4" /> Détails
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {filteredMembers.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Aucun membre trouvé</p>
              </div>
            )}
          </div>
        )}

        {/* Books Tab */}
        {activeTab === 'books' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-800">Catalogue ({books.length})</h3>
              <button
                onClick={() => setShowModal('addBook')}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold"
              >
                <Plus className="w-5 h-5" /> Nouveau Livre
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechercher un livre (Titre, Auteur, ISBN...)"
                  className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="all">Toutes les catégories ({books.length})</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat} ({booksByCategory[cat] || 0})</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="grid gap-4">
              {filteredBooks.map(book => (
                <div key={book.id} className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="bg-indigo-100 p-4 rounded-lg">
                      {/* Placeholder for QR Code / Barcode image */}
                      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(book.barcode)}`} className="w-24 h-24" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800">{book.title}</h3>
                      <p className="text-gray-600">par {book.author}</p>
                      <div className="flex flex-wrap gap-2 mt-2 text-sm text-gray-600">
                        {book.isbn && <span>ISBN: {book.isbn}</span>}
                        {book.year && <span>• {book.year}</span>}
                        {book.category && <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded">• {book.category}</span>}
                        {book.shelf && <span className="font-semibold text-indigo-600">• Cote: {book.shelf}</span>}
                      </div>
                      <div className="flex gap-2 mt-2">
                        <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-mono">
                          {book.barcode}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          book.available > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {book.available}/{book.copies} disponible(s)
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {book.available > 0 && members.length > 0 && (
                        <button
                          onClick={() => { setSelectedBook(book); setShowModal('loanBook'); }}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          Prêter
                        </button>
                      )}
                      {isAdmin && (
                        <>
                          <button
                            onClick={() => { setEditingItem(book); setShowModal('editBook'); }}
                            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 flex items-center gap-2"
                          >
                            <Edit2 className="w-4 h-4" /> Modifier
                          </button>
                          <button
                            onClick={() => deleteBook(book.id)}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" /> Supprimer
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredBooks.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Book className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Aucun livre trouvé</p>
              </div>
            )}
          </div>
        )}

        {/* Loans Tab */}
        {activeTab === 'loans' && (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-800">Prêts en cours ({loans.filter(l => !l.returned).length})</h3>
            
            <div className="grid gap-4">
              {loans.filter(l => !l.returned).map(loan => {
                const book = books.find(b => b.id === loan.bookId);
                const member = members.find(m => m.id === loan.memberId);
                const daysUntilDue = Math.ceil((new Date(loan.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
                const isOverdue = daysUntilDue < 0;

                return (
                  <div 
                    key={loan.id} 
                    className={`p-4 rounded-lg border-2 shadow-sm transition-shadow ${isOverdue ? 'bg-red-100 border-red-400' : 'bg-white border-indigo-200 hover:shadow-md'}`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-gray-800">{book?.title}</h4>
                        <p className="text-gray-600">👤 {member?.name} - {member?.memberCode}</p>
                        <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          Emprunté le: {new Date(loan.loanDate).toLocaleDateString('fr-FR')}
                        </p>
                        <p className={`text-sm mt-1 font-semibold flex items-center gap-2 ${isOverdue ? 'text-red-700' : 'text-green-700'}`}>
                          <Calendar className="w-4 h-4" />
                          Retour prévu: {new Date(loan.dueDate).toLocaleDateString('fr-FR')}
                          {isOverdue && <span className="ml-2 px-2 py-0.5 bg-red-700 text-white rounded text-xs">RETARD ({Math.abs(daysUntilDue)} j)</span>}
                        </p>
                        {isOverdue && (
                          <p className="text-sm text-red-700 font-bold mt-2 flex items-center gap-1">
                            <DollarSign className="w-4 h-4" /> Pénalité estimée: {Math.abs(daysUntilDue) * settings.lateFeePerDay} {settings.currency}
                          </p>
                        )}
                      </div>
                      
                      <button
                        onClick={() => returnLoan(loan.id)}
                        className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold flex items-center gap-2 ml-4 flex-shrink-0"
                      >
                        <Check className="w-5 h-5" />
                        Retourner
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {loans.filter(l => !l.returned).length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Aucun prêt en cours</p>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Settings className="w-6 h-6" /> Paramètres {isAdmin && <span className="text-sm bg-green-100 text-green-800 px-3 py-1 rounded-full">Mode Admin</span>}
            </h2>
            
            {!isAdmin && (
              <div className="p-4 bg-yellow-50 border-2 border-yellow-200 rounded-lg mb-6">
                <p className="text-yellow-800">🔒 Connectez-vous en mode admin pour modifier les paramètres avancés</p>
              </div>
            )}

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nom de la bibliothèque</label>
                  <input
                    type="text"
                    value={(() => settings.libraryName)()}
                    onChange={(e) => {
                      const newSettings = {...settings, libraryName: e.target.value};
                      setSettings(newSettings);
                      localStorage.setItem('lib_settings', JSON.stringify(newSettings));
                    }}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    disabled={!isAdmin}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Logo de la bibliothèque</label>
                  <label className={`flex items-center justify-center px-4 py-2 rounded-lg ${isAdmin ? 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer' : 'bg-gray-300 cursor-not-allowed'} text-white`}>
                    <Upload className="w-4 h-4 mr-2" />
                    Télécharger Logo
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'logo')} className="hidden" disabled={!isAdmin} />
                  </label>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Jours de prêt maximum</label>
                  <input
                    type="number"
                    value={(() => settings.loanDays)()}
                    onChange={(e) => {
                      const newSettings = {...settings, loanDays: parseInt(e.target.value) || 1};
                      setSettings(newSettings);
                      localStorage.setItem('lib_settings', JSON.stringify(newSettings));
                    }}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    min="1"
                    disabled={!isAdmin}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Max. prêts par membre</label>
                  <input
                    type="number"
                    value={(() => settings.maxLoansPerMember)()}
                    onChange={(e) => {
                      const newSettings = {...settings, maxLoansPerMember: parseInt(e.target.value) || 1};
                      setSettings(newSettings);
                      localStorage.setItem('lib_settings', JSON.stringify(newSettings));
                    }}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    min="1"
                    disabled={!isAdmin}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Frais de retard (par jour)</label>
                  <input
                    type="number"
                    value={(() => settings.lateFeePerDay)()}
                    onChange={(e) => {
                      const newSettings = {...settings, lateFeePerDay: parseFloat(e.target.value) || 0};
                      setSettings(newSettings);
                      localStorage.setItem('lib_settings', JSON.stringify(newSettings));
                    }}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    min="0"
                    step="0.01"
                    disabled={!isAdmin}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Devise</label>
                  <input
                    type="text"
                    value={(() => settings.currency)()}
                    onChange={(e) => {
                      const newSettings = {...settings, currency: e.target.value};
                      setSettings(newSettings);
                      localStorage.setItem('lib_settings', JSON.stringify(newSettings));
                    }}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    disabled={!isAdmin}
                  />
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Mail className="w-5 h-5" /> Paramètres Email
                </h3>
                <div className="space-y-4">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={settings.emailEnabled}
                      onChange={(e) => {
                        const newSettings = {...settings, emailEnabled: e.target.checked};
                        setSettings(newSettings);
                        localStorage.setItem('lib_settings', JSON.stringify(newSettings));
                      }}
                      className="w-5 h-5 text-indigo-600 rounded"
                      disabled={!isAdmin}
                    />
                    <span className="text-gray-700">Activer les notifications par email</span>
                  </label>
                  
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={settings.autoEmailReminders}
                      onChange={(e) => {
                        const newSettings = {...settings, autoEmailReminders: e.target.checked};
                        setSettings(newSettings);
                        localStorage.setItem('lib_settings', JSON.stringify(newSettings));
                      }}
                      className="w-5 h-5 text-indigo-600 rounded"
                      disabled={!isAdmin}
                    />
                    <span className="text-gray-700">Envoyer des rappels automatiques avant la date d'échéance</span>
                  </label>
                </div>
              </div>

              {isAdmin && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Key className="w-5 h-5" /> Mot de passe Admin
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Nouveau mot de passe</label>
                      <input
                        type="password"
                        placeholder="Nouveau mot de passe"
                        onChange={(e) => setSettings({...settings, adminPassword: e.target.value})}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={() => {
                          localStorage.setItem('lib_settings', JSON.stringify(settings));
                          alert('✅ Mot de passe Admin mis à jour!');
                        }}
                        className="w-full px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold flex items-center justify-center gap-2"
                      >
                        <Save className="w-4 h-4" /> Sauvegarder
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {isAdmin && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-bold text-red-600 mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" /> Zones de Danger
                  </h3>
                  <div className="flex gap-4">
                    <button
                      onClick={() => {
                        if (window.confirm('⚠️ ATTENTION! Êtes-vous sûr de vouloir réinitialiser TOUTES les données (membres, livres, prêts, paramètres) ? Cette action est irréversible.')) {
                          localStorage.clear();
                          loadData();
                          setIsAdmin(false);
                          alert('✅ Toutes les données ont été réinitialisées.');
                        }
                      }}
                      className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center justify-center gap-2 font-semibold"
                    >
                      <RefreshCw className="w-5 h-5" />
                      Réinitialiser toutes les données
                    </button>
                    <button
                      onClick={() => {
                        setIsAdmin(false);
                        alert('Déconnexion admin réussie');
                      }}
                      className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2"
                    >
                      <Lock className="w-5 h-5" />
                      Se déconnecter
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}