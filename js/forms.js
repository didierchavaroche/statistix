document.addEventListener('DOMContentLoaded', () => {
    // Check if forms section exists
    const formsSection = document.getElementById('forms');
    if (!formsSection) return;
    
    // Elements
    const formsList = document.querySelector('.forms-list');
    const createFormBtn = document.getElementById('create-form');
    
    // Event listeners
    if (createFormBtn) {
        createFormBtn.addEventListener('click', createNewForm);
    }
    
    // Delegate click events for form actions
    if (formsList) {
        formsList.addEventListener('click', (e) => {
            if (e.target.classList.contains('edit-form')) {
                const formItem = e.target.closest('.form-item');
                const formName = formItem.querySelector('h3').textContent;
                editForm(formName);
            } else if (e.target.classList.contains('view-data')) {
                const formItem = e.target.closest('.form-item');
                const formName = formItem.querySelector('h3').textContent;
                viewFormData(formName);
            }
        });
    }
    
    // Create new form
    function createNewForm() {
        const formName = prompt('Nom du nouveau formulaire:');
        if (!formName || !formName.trim()) return;
        
        const now = new Date();
        const formattedDate = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
        
        // Create form data
        const formId = Date.now().toString();
        const formData = {
            id: formId,
            name: formName,
            createdAt: now.toISOString(),
            lastModified: now.toISOString(),
            fields: [],
            submissions: []
        };
        
        // Save form to localStorage
        saveForms(formData);
        
        // Create form UI element
        addFormToUI(formData, formattedDate);
        
        // Show edit form modal
        editForm(formName);
    }
    
    // Edit form
    function editForm(formName) {
        // Find form data
        const forms = JSON.parse(localStorage.getItem('forms') || '[]');
        const form = forms.find(f => f.name === formName);
        if (!form) return;
        
        // Create modal for form editing
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close">&times;</span>
                <h2>Modifier le formulaire: ${formName}</h2>
                <div class="form-editor">
                    <div class="form-fields">
                        <h3>Champs du formulaire</h3>
                        <div class="fields-list"></div>
                        <button id="add-field">Ajouter un champ</button>
                    </div>
                    <div class="form-preview">
                        <h3>Aperçu</h3>
                        <div class="preview-container"></div>
                    </div>
                </div>
                <div class="modal-actions">
                    <button id="save-form">Enregistrer</button>
                    <button id="cancel-edit">Annuler</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add modal styles if not already added
        if (!document.getElementById('modal-style')) {
            const style = document.createElement('style');
            style.id = 'modal-style';
            style.textContent = `
                .modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background-color: rgba(0, 0, 0, 0.7);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
                
                .modal-content {
                    background-color: white;
                    padding: 2rem;
                    border-radius: 5px;
                    width: 90%;
                    max-width: 1000px;
                    max-height: 90vh;
                    overflow-y: auto;
                }
                
                .close {
                    float: right;
                    cursor: pointer;
                    font-size: 1.5rem;
                }
                
                .form-editor {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 2rem;
                    margin: 1rem 0;
                }
                
                .form-fields, .form-preview {
                    background-color: var(--light-color);
                    padding: 1rem;
                    border-radius: 5px;
                }
                
                .field-item {
                    background-color: white;
                    padding: 1rem;
                    margin-bottom: 1rem;
                    border-left: 4px solid var(--primary-color);
                    border-radius: 5px;
                }
                
                .field-item h4 {
                    margin-bottom: 0.5rem;
                }
                
                .field-actions {
                    display: flex;
                    gap: 0.5rem;
                    margin-top: 0.5rem;
                }
                
                .modal-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 1rem;
                    margin-top: 1rem;
                }
                
                @media screen and (max-width: 768px) {
                    .form-editor {
                        grid-template-columns: 1fr;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Elements
        const closeBtn = modal.querySelector('.close');
        const addFieldBtn = modal.querySelector('#add-field');
        const saveFormBtn = modal.querySelector('#save-form');
        const cancelEditBtn = modal.querySelector('#cancel-edit');
        const fieldsList = modal.querySelector('.fields-list');
        const previewContainer = modal.querySelector('.preview-container');
        
        // Close modal
        function closeModal() {
            modal.remove();
        }
        
        closeBtn.addEventListener('click', closeModal);
        cancelEditBtn.addEventListener('click', closeModal);
        
        // Add field button
        addFieldBtn.addEventListener('click', () => {
            const fieldType = prompt('Type de champ (texte, nombre, email, date, liste):');
            if (!fieldType || !fieldType.trim()) return;
            
            const fieldName = prompt('Nom du champ:');
            if (!fieldName || !fieldName.trim()) return;
            
            const required = confirm('Ce champ est-il obligatoire?');
            
            let options = [];
            if (fieldType.toLowerCase() === 'liste') {
                const optionsStr = prompt('Options (séparées par des virgules):');
                if (optionsStr && optionsStr.trim()) {
                    options = optionsStr.split(',').map(o => o.trim());
                }
            }
            
            const fieldId = Date.now().toString();
            const field = {
                id: fieldId,
                name: fieldName,
                type: fieldType.toLowerCase(),
                required,
                options
            };
            
            form.fields.push(field);
            
            // Update UI
            refreshFieldsList();
            updatePreview();
        });
        
        // Save form
        saveFormBtn.addEventListener('click', () => {
            // Update form data
            form.lastModified = new Date().toISOString();
            
            // Save to localStorage
            const forms = JSON.parse(localStorage.getItem('forms') || '[]');
            const index = forms.findIndex(f => f.id === form.id);
            if (index !== -1) {
                forms[index] = form;
            } else {
                forms.push(form);
            }
            localStorage.setItem('forms', JSON.stringify(forms));
            
            // Update UI
            const formItems = document.querySelectorAll('.form-item');
            for (const item of formItems) {
                if (item.querySelector('h3').textContent === formName) {
                    const now = new Date();
                    const formattedDate = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
                    item.querySelector('p').textContent = `Dernière modification: ${formattedDate}`;
                    break;
                }
            }
            
            // Close modal
            closeModal();
            
            showNotification('Formulaire enregistré avec succès!');
        });
        
        // Refresh fields list
        function refreshFieldsList() {
            fieldsList.innerHTML = '';
            
            if (form.fields.length === 0) {
                fieldsList.innerHTML = '<p>Aucun champ pour le moment. Cliquez sur "Ajouter un champ" pour commencer.</p>';
                return;
            }
            
            form.fields.forEach(field => {
                const fieldItem = document.createElement('div');
                fieldItem.className = 'field-item';
                fieldItem.dataset.id = field.id;
                
                fieldItem.innerHTML = `
                    <h4>${field.name}</h4>
                    <div>Type: ${field.type}</div>
                    <div>Requis: ${field.required ? 'Oui' : 'Non'}</div>
                    ${field.options && field.options.length > 0 ? `<div>Options: ${field.options.join(', ')}</div>` : ''}
                    <div class="field-actions">
                        <button class="edit-field">Modifier</button>
                        <button class="delete-field">Supprimer</button>
                    </div>
                `;
                
                fieldsList.appendChild(fieldItem);
            });
            
            // Add edit and delete field event listeners
            const editFieldBtns = fieldsList.querySelectorAll('.edit-field');
            const deleteFieldBtns = fieldsList.querySelectorAll('.delete-field');
            
            editFieldBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const fieldItem = e.target.closest('.field-item');
                    const fieldId = fieldItem.dataset.id;
                    const field = form.fields.find(f => f.id === fieldId);
                    if (!field) return;
                    
                    const fieldName = prompt('Nom du champ:', field.name);
                    if (!fieldName || !fieldName.trim()) return;
                    
                    const required = confirm('Ce champ est-il obligatoire?');
                    
                    let options = field.options || [];
                    if (field.type === 'liste') {
                        const optionsStr = prompt('Options (séparées par des virgules):', field.options.join(', '));
                        if (optionsStr && optionsStr.trim()) {
                            options = optionsStr.split(',').map(o => o.trim());
                        }
                    }
                    
                    field.name = fieldName;
                    field.required = required;
                    field.options = options;
                    
                    // Update UI
                    refreshFieldsList();
                    updatePreview();
                });
            });
            
            deleteFieldBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const fieldItem = e.target.closest('.field-item');
                    const fieldId = fieldItem.dataset.id;
                    const index = form.fields.findIndex(f => f.id === fieldId);
                    if (index === -1) return;
                    
                    if (confirm('Êtes-vous sûr de vouloir supprimer ce champ?')) {
                        form.fields.splice(index, 1);
                        
                        // Update UI
                        refreshFieldsList();
                        updatePreview();
                    }
                });
            });
        }
        
        // Update preview
        function updatePreview() {
            previewContainer.innerHTML = '';
            
            if (form.fields.length === 0) {
                previewContainer.innerHTML = '<p>Ajoutez des champs pour voir l\'aperçu du formulaire.</p>';
                return;
            }
            
            const formEl = document.createElement('form');
            formEl.className = 'preview-form';
            
            form.fields.forEach(field => {
                const fieldContainer = document.createElement('div');
                fieldContainer.className = 'form-group';
                
                const label = document.createElement('label');
                label.htmlFor = field.id;
                label.textContent = `${field.name}${field.required ? ' *' : ''}:`;
                
                fieldContainer.appendChild(label);
                
                let input;
                
                switch (field.type) {
                    case 'texte':
                        input = document.createElement('input');
                        input.type = 'text';
                        input.id = field.id;
                        input.required = field.required;
                        break;
                    case 'nombre':
                        input = document.createElement('input');
                        input.type = 'number';
                        input.id = field.id;
                        input.required = field.required;
                        break;
                    case 'email':
                        input = document.createElement('input');
                        input.type = 'email';
                        input.id = field.id;
                        input.required = field.required;
                        break;
                    case 'date':
                        input = document.createElement('input');
                        input.type = 'date';
                        input.id = field.id;
                        input.required = field.required;
                        break;
                    case 'liste':
                        input = document.createElement('select');
                        input.id = field.id;
                        input.required = field.required;
                        
                        const defaultOption = document.createElement('option');
                        defaultOption.value = '';
                        defaultOption.textContent = 'Sélectionner une option';
                        input.appendChild(defaultOption);
                        
                        field.options.forEach(option => {
                            const optionEl = document.createElement('option');
                            optionEl.value = option.toLowerCase().replace(/\s+/g, '-');
                            optionEl.textContent = option;
                            input.appendChild(optionEl);
                        });
                        break;
                    default:
                        input = document.createElement('input');
                        input.type = 'text';
                        input.id = field.id;
                        input.required = field.required;
                }
                
                fieldContainer.appendChild(input);
                formEl.appendChild(fieldContainer);
            });
            
            const submitBtn = document.createElement('button');
            submitBtn.type = 'submit';
            submitBtn.textContent = 'Soumettre';
            formEl.appendChild(submitBtn);
            
            previewContainer.appendChild(formEl);
            
            // Add form styles
            if (!document.getElementById('form-preview-style')) {
                const style = document.createElement('style');
                style.id = 'form-preview-style';
                style.textContent = `
                    .preview-form {
                        display: flex;
                        flex-direction: column;
                        gap: 1rem;
                    }
                    
                    .form-group {
                        display: flex;
                        flex-direction: column;
                        gap: 0.5rem;
                    }
                    
                    .form-group label {
                        font-weight: bold;
                    }
                    
                    .preview-form button {
                        align-self: flex-start;
                        margin-top: 1rem;
                    }
                `;
                document.head.appendChild(style);
            }
            
            // Prevent form submission in preview
            formEl.addEventListener('submit', (e) => {
                e.preventDefault();
            });
        }
        
        // Initialize UI
        refreshFieldsList();
        updatePreview();
    }
    
    // View form data
    function viewFormData(formName) {
        // Find form data
        const forms = JSON.parse(localStorage.getItem('forms') || '[]');
        const form = forms.find(f => f.name === formName);
        if (!form) return;
        
        // Show modal with form data
        alert(`Les données du formulaire "${formName}" seront affichées ici.\nNombre de soumissions: ${form.submissions ? form.submissions.length : 0}`);
    }
    
    // Save form to localStorage
    function saveForms(formData) {
        const forms = JSON.parse(localStorage.getItem('forms') || '[]');
        const index = forms.findIndex(f => f.id === formData.id);
        if (index !== -1) {
            forms[index] = formData;
        } else {
            forms.push(formData);
        }
        localStorage.setItem('forms', JSON.stringify(forms));
    }
    
    // Add form to UI
    function addFormToUI(formData, formattedDate) {
        const formsList = document.querySelector('.forms-list');
        const createFormBtn = document.getElementById('create-form');
        if (!formsList || !createFormBtn) return;
        
        const formItem = document.createElement('div');
        formItem.className = 'form-item';
        formItem.innerHTML = `
            <h3>${formData.name}</h3>
            <p>Dernière modification: ${formattedDate}</p>
            <div class="form-actions">
                <button class="edit-form">Modifier</button>
                <button class="view-data">Voir données</button>
            </div>
        `;
        
        formsList.insertBefore(formItem, createFormBtn);
    }
}); 