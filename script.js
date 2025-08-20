// Variáveis globais
let contacts = []; // Array para armazenar a lista de contatos
let currentContactId = null; // Armazena o ID do contato sendo editado (null se for um novo contato)
let deleteContactId = null; // Armazena o ID do contato a ser excluído
const STORAGE_KEY = 'agenda_contacts'; // Chave para armazenar os contatos no localStorage

// Elementos do DOM
const contactForm = document.getElementById('contact-form'); // Formulário de adicionar/editar contato
const contactsList = document.getElementById('contacts-list'); // Container da lista de contatos
const searchInput = document.getElementById('search'); // Campo de busca
const cancelBtn = document.getElementById('cancel-btn'); // Botão de cancelar edição
const modal = document.getElementById('confirm-modal'); // Modal de confirmação de exclusão
const confirmYesBtn = document.getElementById('confirm-yes'); // Botão de confirmação do modal
const confirmNoBtn = document.getElementById('confirm-no'); // Botão de negação do modal

/**
 * Carrega os contatos do localStorage
 * Se não houver dados salvos, inicia com um array vazio
 */
function loadContacts() {
    try {
        // Tenta obter os dados salvos no localStorage
        const savedData = localStorage.getItem(STORAGE_KEY);
        
        if (savedData) {
            // Se existirem dados salvos, converte de JSON para objeto JavaScript
            const data = JSON.parse(savedData);
            // Garante que os dados são um array, senão usa um array vazio
            contacts = Array.isArray(data) ? data : [];
        } else {
            // Se não houver dados salvos, inicia com um array vazio
            contacts = [];
            // Salva o array vazio no localStorage
            saveContacts();
        }
        // Renderiza a lista de contatos na tela
        renderContacts();
    } catch (error) {
        // Em caso de erro, loga no console e inicia com array vazio
        console.error('Erro ao carregar contatos:', error);
        contacts = [];
    }
}

// Quando o DOM estiver completamente carregado, configura os event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Carrega os contatos do localStorage
    loadContacts();
    
    // Adiciona o listener para o envio do formulário
    contactForm.addEventListener('submit', handleSubmit);
    // Adiciona o listener para a busca em tempo real
    searchInput.addEventListener('input', handleSearch);
    // Adiciona o listener para o botão de cancelar edição
    cancelBtn.addEventListener('click', cancelEdit);
    // Adiciona os listeners para os botões do modal de confirmação
    confirmYesBtn.addEventListener('click', confirmDelete);
    confirmNoBtn.addEventListener('click', closeModal);
});

/**
 * Salva a lista de contatos no localStorage
 */
function saveContacts() {
    try {
        // Converte o array de contatos para JSON e salva no localStorage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    } catch (error) {
        // Em caso de erro, loga no console
        console.error('Erro ao salvar contatos:', error);
    }
}

/**
 * Adiciona um novo contato à lista
 * @param {Object} contact - O objeto contendo os dados do contato
 */
async function addContact(contact) {
    // Cria um novo objeto de contato com um ID único baseado no timestamp
    const newContact = {
        id: Date.now().toString(), // Gera um ID único baseado no timestamp atual
        ...contact // Usa o operador spread para incluir todas as propriedades do contato
    };
    // Adiciona o novo contato ao array
    contacts.push(newContact);
    // Salva a lista atualizada no localStorage
    await saveContacts();
    // Atualiza a exibição da lista de contatos
    renderContacts();
}

/**
 * Atualiza um contato existente
 * @param {string} id - O ID do contato a ser atualizado
 * @param {Object} updatedContact - Objeto com as propriedades atualizadas do contato
 */
async function updateContact(id, updatedContact) {
    // Encontra o índice do contato no array
    const index = contacts.findIndex(contact => contact.id === id);
    
    // Se o contato for encontrado (índice diferente de -1)
    if (index !== -1) {
        // Atualiza o contato mantendo o ID original e mesclando com as novas propriedades
        /*
            { ... } - Cria um novo objeto
            ...contacts[index] - Espalha todas as propriedades do contato existente
            ...updatedContact - Espalha todas as propriedades do objeto com as atualizações
            Se houver propriedades com o mesmo nome, o valor do updatedContact sobrescreve o valor do contacts[index]
        */
        contacts[index] = { ...contacts[index], ...updatedContact };
        // Salva as alterações no localStorage
        await saveContacts();
        // Atualiza a exibição
        renderContacts();
    }
}

/**
 * Remove um contato da lista
 * @param {string} id - O ID do contato a ser removido
 */
async function deleteContact(id) {
    // Filtra o array, mantendo apenas os contatos cujo ID é diferente do ID a ser removido
    contacts = contacts.filter(contact => contact.id !== id);
    // Salva a lista atualizada no localStorage
    await saveContacts();
    // Atualiza a exibição
    renderContacts();
    // Fecha o modal de confirmação
    closeModal();
}

/**
 * Busca um contato pelo seu ID
 * @param {string} id - O ID do contato a ser encontrado
 * @returns {Object|undefined} O contato encontrado ou undefined se não existir
 */
function getContactById(id) {
    // Retorna o primeiro contato cujo ID corresponde ao parâmetro
    return contacts.find(contact => contact.id === id);
}

/**
 * Renderiza a lista de contatos na tela
 * @param {Array} contactsToRender - Array opcional de contatos a serem renderizados (útil para busca/filtro)
 */
function renderContacts(contactsToRender = contacts) {
    // Se não houver contatos para renderizar
    if (contactsToRender.length === 0) {
        // Exibe uma mensagem informativa
        contactsList.innerHTML = '<p class="no-contacts">Nenhum contato cadastrado.</p>';
        return;
    }

    // Gera o HTML para cada contato e junta tudo em uma única string
    contactsList.innerHTML = contactsToRender.map(contact => `
        <div class="contact-item" data-id="${contact.id}">
            <div class="contact-info">
                <h3>${contact.name}</h3>
                <p>${contact.phone}</p>
                ${contact.email ? `<p>${contact.email}</p>` : ''}
                ${contact.address ? `<p>${contact.address}</p>` : ''}
            </div>
            <div class="contact-actions">
                <button class="edit-btn" data-id="${contact.id}">Editar</button>
                <button class="delete-btn" data-id="${contact.id}">Excluir</button>
            </div>
        </div>
    `).join(''); // Converte o array de strings em uma única string

    // Adiciona event listeners aos botões de editar
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Impede a propagação do evento
            const id = e.target.dataset.id; // Obtém o ID do contato a ser editado
            editContact(id); // Chama a função de edição
        });
    });

    // Adiciona event listeners aos botões de excluir
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Impede a propagação do evento
            const id = e.target.dataset.id; // Obtém o ID do contato a ser excluído
            showDeleteConfirmation(id); // Mostra o modal de confirmação
        });
    });
}

/**
 * Manipula o envio do formulário (adicionar/editar contato)
 * @param {Event} e - O evento de submit do formulário
 */
function handleSubmit(e) {
    e.preventDefault(); // Impede o comportamento padrão do formulário
    
    // Obtém e limpa os valores dos campos do formulário
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const address = document.getElementById('address').value.trim();
    
    // Cria um objeto com os dados do contato
    const contact = { name, phone, email, address };
    
    // Verifica se está no modo de edição (currentContactId não é nulo)
    if (currentContactId) {
        // Atualiza o contato existente
        updateContact(currentContactId, contact);
        // Atualiza a interface
        document.getElementById('form-title').textContent = 'Adicionar Contato';
        currentContactId = null; // Reseta o ID do contato em edição
        cancelBtn.style.display = 'none'; // Esconde o botão de cancelar
    } else {
        // Adiciona um novo contato
        addContact(contact);
    }
    
    // Reseta o formulário
    contactForm.reset();
}

/**
 * Preenche o formulário com os dados do contato para edição
 * @param {string} id - O ID do contato a ser editado
 */
function editContact(id) {
    // Busca o contato pelo ID
    const contact = getContactById(id);
    
    if (contact) {
        // Preenche os campos do formulário com os dados do contato
        document.getElementById('name').value = contact.name;
        document.getElementById('phone').value = contact.phone;
        document.getElementById('email').value = contact.email || ''; // Usa string vazia se não houver e-mail
        document.getElementById('address').value = contact.address || ''; // Usa string vazia se não houver endereço
        document.getElementById('contact-id').value = contact.id;
        
        // Atualiza a interface para o modo de edição
        document.getElementById('form-title').textContent = 'Editar Contato';
        currentContactId = id; // Armazena o ID do contato em edição
        cancelBtn.style.display = 'inline-block'; // Mostra o botão de cancelar
        
        // Rolagem suave até o formulário para melhor experiência do usuário
        document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
    }
}

/**
 * Cancela a edição em andamento e reseta o formulário
 */
function cancelEdit() {
    contactForm.reset(); // Limpa o formulário
    currentContactId = null; // Reseta o ID do contato em edição
    document.getElementById('form-title').textContent = 'Adicionar Contato'; // Atualiza o título
    cancelBtn.style.display = 'none'; // Esconde o botão de cancelar
}

/**
 * Exibe o modal de confirmação para exclusão de contato
 * @param {string} id - O ID do contato a ser excluído
 */
function showDeleteConfirmation(id) {
    deleteContactId = id; // Armazena o ID do contato a ser excluído
    modal.style.display = 'flex'; // Exibe o modal
}

/**
 * Fecha o modal de confirmação
 */
function closeModal() {
    modal.style.display = 'none'; // Esconde o modal
    deleteContactId = null; // Reseta o ID do contato a ser excluído
}

/**
 * Confirma a exclusão do contato
 */
function confirmDelete() {
    if (deleteContactId) {
        deleteContact(deleteContactId); // Chama a função para excluir o contato
    }
}

/**
 * Filtra os contatos com base no termo de busca
 * @param {Event} e - O evento de input do campo de busca
 */
function handleSearch(e) {
    // Obtém e converte o termo de busca para minúsculas
    const searchTerm = e.target.value.toLowerCase();
    
    // Se o campo de busca estiver vazio, renderiza todos os contatos
    if (searchTerm === '') {
        renderContacts();
        return;
    }
    
    // Filtra os contatos que correspondem ao termo de busca em qualquer campo
    const filteredContacts = contacts.filter(contact => 
        contact.name.toLowerCase().includes(searchTerm) || // Busca no nome
        contact.phone.includes(searchTerm) || // Busca no telefone
        (contact.email && contact.email.toLowerCase().includes(searchTerm)) || // Busca no e-mail (se existir)
        (contact.address && contact.address.toLowerCase().includes(searchTerm)) // Busca no endereço (se existir)
    );
    
    // Renderiza apenas os contatos filtrados
    renderContacts(filteredContacts);
}

// Fecha o modal quando o usuário clica fora do conteúdo
window.addEventListener('click', (e) => {
    // Verifica se o clique foi diretamente no modal (fora do conteúdo)
    if (e.target === modal) {
        closeModal();
    }
});