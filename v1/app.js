'use strict';
/*
 * Gestion de projet locale — application monofichier, sans serveur ni réseau.
 * Règles de sécurité suivies dans tout le code :
 *  - aucune donnée n'est insérée via innerHTML/outerHTML/insertAdjacentHTML ;
 *    le DOM est construit avec createElement + textContent ;
 *  - aucun gestionnaire d'événement inline (onclick="...") ;
 *  - toute donnée chargée (stockage ou import) passe par normalize() ;
 *  - aucune requête réseau (CSP connect-src 'none' en plus).
 */
(function () {

  /* ===================== 1. Traductions ===================== */
  const I18N = {
    fr: {
      appTitle: 'Gestion de projet', dashboard: 'Tableau de bord', kanban: 'Kanban', table: 'Tableau',
      gantt: 'Gantt', templates: 'Modèles', projects: 'Projets', settings: 'Paramètres',
      lock: 'Verrouiller', locked: 'Données chiffrées', unlocked: 'Données non chiffrées',
      search: 'Rechercher…', allProjects: 'Tous les projets', allStatus: 'Tous les statuts', allPrio: 'Toutes priorités',
      newTask: 'Nouvelle tâche', noProject: 'Sans projet',
      todo: 'À faire', doing: 'En cours', done: 'Terminé',
      low: 'Basse', medium: 'Moyenne', high: 'Haute',
      title: 'Titre', project: 'Projet', status: 'Statut', priority: 'Priorité', assignee: 'Responsable',
      start: 'Début', due: 'Échéance', description: 'Description', attachments: 'Pièces jointes',
      save: 'Enregistrer', cancel: 'Annuler', del: 'Supprimer', edit: 'Modifier', close: 'Fermer',
      fromTemplate: 'Partir d’un modèle', none: '— aucun —', saveAsTemplate: 'Enregistrer comme modèle',
      addFile: 'Ajouter un fichier', download: 'Télécharger', fileTooBig: 'Fichier trop volumineux (5 Mo maximum).',
      titleRequired: 'Le titre est obligatoire.', dueBeforeStart: 'L’échéance précède le début.',
      confirmDeleteTask: 'Supprimer cette tâche ?', confirmDeleteProject: 'Supprimer ce projet ? Ses tâches seront conservées, sans projet.',
      confirmDeleteTemplate: 'Supprimer ce modèle ?',
      total: 'Tâches', overdue: 'En retard', highOpen: 'Priorité haute ouvertes',
      byProject: 'Avancement par projet', upcoming: 'Échéances des 14 prochains jours', nothing: 'Rien à afficher.',
      byPriority: 'Répartition par priorité',
      zoom: 'Zoom', zDay: 'Jours', zWeek: 'Semaines', zMonth: 'Mois', zYear: 'Année entière', today: 'Aujourd’hui',
      print: 'Imprimer / PDF', task: 'Tâche', week: 'S', hiddenUndated: 'tâche(s) sans date ou hors de l’année non affichée(s)',
      newTemplate: 'Nouveau modèle', name: 'Nom', durationDays: 'Durée (jours)', templateUsed: 'Modèle',
      newProject: 'Nouveau projet', color: 'Couleur', tasksCount: 'tâche(s)',
      language: 'Langue', auto: 'Automatique', autoLock: 'Verrouillage automatique après inactivité (minutes, 0 = jamais)',
      security: 'Sécurité', backup: 'Sauvegarde et exports', danger: 'Zone sensible',
      encOn: 'Les données sont chiffrées sur cet ordinateur (AES-256-GCM, clé dérivée du mot de passe).',
      encOff: 'Les données ne sont PAS chiffrées : toute personne ou tout fichier HTML ouvert localement sur cette session pourrait les lire.',
      changePass: 'Changer le mot de passe', enableEnc: 'Activer le chiffrement', disableEnc: 'Désactiver le chiffrement',
      exportBackup: 'Exporter une sauvegarde (.json)', importBackup: 'Importer une sauvegarde', exportCsv: 'Exporter les tâches (CSV)',
      wipe: 'Effacer toutes les données', confirmWipe: 'Effacer définitivement toutes les données de cette application sur cet ordinateur ?',
      confirmDisable: 'Désactiver le chiffrement ? Les données seront stockées en clair.',
      confirmImport: 'Remplacer toutes les données actuelles par celles de la sauvegarde ?',
      backupEncNote: 'Si le chiffrement est activé, la sauvegarde est chiffrée avec le mot de passe actuel.',
      setupTitle: 'Installer le widget dans ce document', setupText: 'Le widget range ses données dans des tables GP_… de ce document (projets, tâches, sous-tâches, commentaires, temps, membres…). Elles n\u2019existent pas encore. Les créer ? Il faut être propriétaire ou éditeur du document.',
      password: 'Mot de passe', password2: 'Confirmer le mot de passe', passTooShort: 'Au moins 10 caractères.',
      passMismatch: 'Les mots de passe ne correspondent pas.', createEnc: 'Chiffrer et commencer',
      noEnc: 'Continuer sans chiffrement (déconseillé)', unlockTitle: 'Application verrouillée', unlock: 'Déverrouiller',
      badPass: 'Mot de passe incorrect.', working: 'Patientez…', noCrypto: 'Le chiffrement n’est pas disponible dans ce navigateur.',
      newPass: 'Nouveau mot de passe', backupPass: 'Mot de passe de la sauvegarde (si chiffrée)', file: 'Fichier',
      importOk: 'Sauvegarde importée.', importBad: 'Fichier de sauvegarde invalide ou mot de passe incorrect.',
      saved: 'Enregistré.', storageErr: 'Échec de l’enregistrement : espace de stockage insuffisant ?',
      about: 'À propos', aboutText: 'Widget Grist de gestion de projet. Les données sont stockées dans les tables GP_… de ce document et protégées par les règles d\u2019accès de Grist. Le widget ne peut communiquer qu\u2019avec votre instance Grist.',
      storageInfo: 'Stockage utilisé', actions: 'Actions', moveLeft: 'Déplacer à gauche', moveRight: 'Déplacer à droite',
      add: 'Ajouter', open: 'Ouvrir', tplFromTask: 'Modèle créé.', year: 'Année',
      subtasks: 'Sous-tâches', subtask: 'Sous-tâche', milestone: 'Jalon', addSubtask: 'Ajouter une sous-tâche',
      subtaskPlaceholder: 'Nouvelle sous-tâche…', noSubtasks: 'Aucune sous-tâche', editSubtask: 'Modifier la sous-tâche',
      stType: 'Type', stTypeSubtask: '↳ Sous-tâche', stTypeMilestone: '◆ Jalon (une seule date)',
      assignees: 'Responsables', hours: 'Heures estimées', recurrence: 'Récurrence',
      rnone: 'Aucune', rdaily: 'Quotidienne', rweekly: 'Hebdomadaire', rbiweekly: 'Toutes les 2 semaines',
      rmonthly: 'Mensuelle', rquarterly: 'Trimestrielle', ryearly: 'Annuelle',
      blockedBy: 'Bloquée par', blockedByShort: 'Bloquée par', notBlocked: '— aucune —',
      isBlocked: 'Bloquée : terminez d’abord « {x} ».', genOcc: 'Générer les prochaines occurrences',
      occCreated: '{n} occurrence(s) créée(s).', tooManySubtasks: 'Nombre maximal de sous-tâches atteint.',
      archive: 'Archiver', restore: 'Restaurer', archiveTitle: 'Archive', archiveDone: 'Archiver les terminées ({n})',
      noArchived: 'Aucune sous-tâche archivée', confirmDeleteSubtask: 'Supprimer cette sous-tâche ?',
      progress: 'Avancement', expandAll: 'Tout déplier', collapseAll: 'Tout replier', more: '+ {n} autre(s)',
      tplSubtasks: 'Sous-tâches (une par ligne)', subtasksDone: 'Sous-tâches terminées', parentTask: 'Tâche parente',
      type: 'Type', estHours: 'Heures estimées', showSubtasks: 'Afficher les sous-tâches', hideSubtasks: 'Masquer les sous-tâches',
      markDone: 'Marquer comme terminée',
      comments: 'Commentaires', noComments: 'Aucun commentaire', commentPlaceholder: 'Écrire un commentaire…', addComment: 'Commenter',
      confirmDeleteComment: 'Supprimer ce commentaire ?', me: 'Moi', author: 'Votre nom (auteur des commentaires)',
      justNow: 'à l\u2019instant', minutesAgo: 'il y a {n} min', hoursAgo: 'il y a {n} h', daysAgo: 'il y a {n} j',
      timeTracking: 'Suivi du temps', startTimer: 'Démarrer le chronomètre', stopTimer: 'Arrêter', timerRunning: 'Chronomètre en cours',
      totalTime: 'Temps passé', estimated: 'Heures estimées', manualEntry: 'Saisie manuelle', hoursShort: 'h', minutesShort: 'min',
      note: 'Note (facultatif)', timeEntries: 'Saisies', manualLabel: 'manuelle', timerLabel: 'chronomètre',
      badDuration: 'Entrez une durée valide (1 min à 1 000 h).', confirmDeleteEntry: 'Supprimer cette saisie de temps ?',
      saveFirst: 'Enregistrez d\u2019abord la tâche pour ajouter des commentaires et suivre le temps.',
      timersRunning: '{n} chronomètre(s) en cours',
      category: 'Catégorie', categories: 'Catégories', noCategory: 'Sans catégorie', allCategories: 'Toutes catégories',
      newCategory: 'Nouvelle catégorie', confirmDeleteCategory: 'Supprimer cette catégorie ? Elle sera retirée des tâches.',
      tags: 'Tags', tag: 'Tag', allTags: 'Tous les tags', newTag: 'Nouveau tag', addTagPh: 'Nouveau tag…',
      confirmDeleteTag: 'Supprimer ce tag ? Il sera retiré des tâches.', tooManyTags: '20 tags au maximum par tâche.',
      health: 'Météo', allHealth: 'Toutes météos', hNone: 'Non renseignée', hgood: 'Avance bien', hrisk: 'Risque de s\u2019arrêter', hblocked: 'Arrêtée',
      customFields: 'Champs personnalisés', newField: 'Nouveau champ', fieldType: 'Type', fieldOptions: 'Choix (séparés par des virgules)',
      cftext: 'Texte', cfnumber: 'Nombre', cfdate: 'Date', cfcheckbox: 'Case à cocher', cfselect: 'Liste de choix',
      confirmDeleteField: 'Supprimer ce champ ? Ses valeurs seront effacées de toutes les tâches.', yes: 'Oui', no: 'Non',
      oldValue: '(ancienne valeur)', moveUp: 'Monter', moveDown: 'Descendre', customize: 'Personnalisation',
      noItems: 'Aucun élément.', duplicateName: 'Ce nom existe déjà.', byCategory: 'Répartition par catégorie', byHealth: 'Météo des tâches ouvertes',
      timeSpentTotal: 'Temps passé (total)', usedOfEstimate: '{p} % de l\u2019estimation', badNumber: 'Nombre invalide : {f}',
      sync_ok: '✓ Enregistré', sync_pending: '… Enregistrement', sync_error: '⚠ Non enregistré', readOnly: 'Lecture seule',
      readOnlyMsg: 'Vous n\u2019avez que le droit de lecture sur ce document : les modifications ne sont pas enregistrées.',
      syncError: 'Grist a refusé la modification (droits ou règles d\u2019accès). L\u2019affichage est revenu à l\u2019état du document.',
      members: 'Membres', newMember: 'Nouveau membre', addMe: 'M\u2019ajouter', noMembers: 'Aucun membre. Ajoutez les personnes à qui confier des tâches (onglet Personnalisation).',
      confirmDeleteMember: 'Supprimer ce membre ? Il sera retiré des tâches qui lui sont confiées.', email: 'E-mail',
      memberEmailHint: 'L\u2019e-mail doit être celui du compte Grist de la personne : il sert à reconnaître « Mes tâches » et l\u2019auteur des commentaires.',
      badEmail: 'Adresse e-mail invalide.', allAssignees: 'Tous les responsables', myTasks: 'Mes tâches', unassigned: 'Non attribuées',
      uploadError: 'Échec de l\u2019envoi :', downloadError: 'Échec du téléchargement de la pièce jointe.',
      prefsLocal: 'La langue et les réglages du Gantt sont propres à ce navigateur.', identity: 'Identité', connectedAs: 'Connecté en tant que',
      access_owners: 'propriétaire', access_editors: 'éditeur', access_viewers: 'lecteur', access_unknown: 'droits inconnus',
      identityUnknown: 'Identité inconnue : le widget fonctionne en lecture seule.', notMember: 'Vous n\u2019êtes pas dans la liste des membres : ajoutez-vous dans Personnalisation pour utiliser « Mes tâches ».',
      exports: 'Exports', reloadNow: 'Relire le document', gristBackup: 'Pour une sauvegarde complète, utilisez le téléchargement du document dans Grist.',
      noGrist: 'Ce widget doit être ouvert dans Grist (widget personnalisé).', connecting: 'Connexion au document Grist…',
      needFull: 'Le widget a besoin de l\u2019accès complet au document : acceptez-le dans le panneau de droite (Widget → Accès).',
      setupBtn: 'Créer les tables', upgradeTitle: 'Mettre à jour la structure', upgradeText: 'Il manque des éléments dans le document :',
      upgradeBtn: 'Ajouter les éléments manquants', setupError: 'Échec : vérifiez que vous êtes propriétaire ou éditeur du document.'
    },
    en: {
      appTitle: 'Project management', dashboard: 'Dashboard', kanban: 'Kanban', table: 'Table',
      gantt: 'Gantt', templates: 'Templates', projects: 'Projects', settings: 'Settings',
      lock: 'Lock', locked: 'Data encrypted', unlocked: 'Data not encrypted',
      search: 'Search…', allProjects: 'All projects', allStatus: 'All statuses', allPrio: 'All priorities',
      newTask: 'New task', noProject: 'No project',
      todo: 'To do', doing: 'In progress', done: 'Done',
      low: 'Low', medium: 'Medium', high: 'High',
      title: 'Title', project: 'Project', status: 'Status', priority: 'Priority', assignee: 'Assignee',
      start: 'Start', due: 'Due', description: 'Description', attachments: 'Attachments',
      save: 'Save', cancel: 'Cancel', del: 'Delete', edit: 'Edit', close: 'Close',
      fromTemplate: 'Start from a template', none: '— none —', saveAsTemplate: 'Save as template',
      addFile: 'Add a file', download: 'Download', fileTooBig: 'File too large (5 MB max).',
      titleRequired: 'Title is required.', dueBeforeStart: 'Due date is before start date.',
      confirmDeleteTask: 'Delete this task?', confirmDeleteProject: 'Delete this project? Its tasks will be kept without a project.',
      confirmDeleteTemplate: 'Delete this template?',
      total: 'Tasks', overdue: 'Overdue', highOpen: 'Open high priority',
      byProject: 'Progress by project', upcoming: 'Due in the next 14 days', nothing: 'Nothing to show.',
      byPriority: 'By priority',
      zoom: 'Zoom', zDay: 'Days', zWeek: 'Weeks', zMonth: 'Months', zYear: 'Whole year', today: 'Today',
      print: 'Print / PDF', task: 'Task', week: 'W', hiddenUndated: 'task(s) without dates or outside the year not shown',
      newTemplate: 'New template', name: 'Name', durationDays: 'Duration (days)', templateUsed: 'Template',
      newProject: 'New project', color: 'Colour', tasksCount: 'task(s)',
      language: 'Language', auto: 'Automatic', autoLock: 'Auto-lock after inactivity (minutes, 0 = never)',
      security: 'Security', backup: 'Backup and exports', danger: 'Danger zone',
      encOn: 'Data is encrypted on this computer (AES-256-GCM, key derived from the password).',
      encOff: 'Data is NOT encrypted: anyone, or any local HTML file opened in this session, could read it.',
      changePass: 'Change password', enableEnc: 'Enable encryption', disableEnc: 'Disable encryption',
      exportBackup: 'Export a backup (.json)', importBackup: 'Import a backup', exportCsv: 'Export tasks (CSV)',
      wipe: 'Erase all data', confirmWipe: 'Permanently erase all data of this application on this computer?',
      confirmDisable: 'Disable encryption? Data will be stored in clear text.',
      confirmImport: 'Replace all current data with the backup?',
      backupEncNote: 'When encryption is on, the backup is encrypted with the current password.',
      setupTitle: 'Install the widget in this document', setupText: 'The widget stores its data in GP_… tables of this document (projects, tasks, subtasks, comments, time, members…). They do not exist yet. Create them? You must be an owner or editor of the document.',
      password: 'Password', password2: 'Confirm password', passTooShort: 'At least 10 characters.',
      passMismatch: 'Passwords do not match.', createEnc: 'Encrypt and start',
      noEnc: 'Continue without encryption (not recommended)', unlockTitle: 'Application locked', unlock: 'Unlock',
      badPass: 'Wrong password.', working: 'Please wait…', noCrypto: 'Encryption is not available in this browser.',
      newPass: 'New password', backupPass: 'Backup password (if encrypted)', file: 'File',
      importOk: 'Backup imported.', importBad: 'Invalid backup file or wrong password.',
      saved: 'Saved.', storageErr: 'Save failed: not enough storage space?',
      about: 'About', aboutText: 'Grist project management widget. Data is stored in the GP_… tables of this document and protected by Grist access rules. The widget can only communicate with your Grist instance.',
      storageInfo: 'Storage used', actions: 'Actions', moveLeft: 'Move left', moveRight: 'Move right',
      add: 'Add', open: 'Open', tplFromTask: 'Template created.', year: 'Year',
      subtasks: 'Subtasks', subtask: 'Subtask', milestone: 'Milestone', addSubtask: 'Add subtask',
      subtaskPlaceholder: 'New subtask…', noSubtasks: 'No subtasks', editSubtask: 'Edit subtask',
      stType: 'Type', stTypeSubtask: '↳ Subtask', stTypeMilestone: '◆ Milestone (single date)',
      assignees: 'Assignees', hours: 'Estimated hours', recurrence: 'Recurrence',
      rnone: 'None', rdaily: 'Daily', rweekly: 'Weekly', rbiweekly: 'Every 2 weeks',
      rmonthly: 'Monthly', rquarterly: 'Quarterly', ryearly: 'Yearly',
      blockedBy: 'Blocked by', blockedByShort: 'Blocked by', notBlocked: '— none —',
      isBlocked: 'Blocked: finish “{x}” first.', genOcc: 'Generate next occurrences',
      occCreated: '{n} occurrence(s) created.', tooManySubtasks: 'Maximum number of subtasks reached.',
      archive: 'Archive', restore: 'Restore', archiveTitle: 'Archive', archiveDone: 'Archive completed ({n})',
      noArchived: 'No archived subtask', confirmDeleteSubtask: 'Delete this subtask?',
      progress: 'Progress', expandAll: 'Expand all', collapseAll: 'Collapse all', more: '+ {n} more',
      tplSubtasks: 'Subtasks (one per line)', subtasksDone: 'Completed subtasks', parentTask: 'Parent task',
      type: 'Type', estHours: 'Estimated hours', showSubtasks: 'Show subtasks', hideSubtasks: 'Hide subtasks',
      markDone: 'Mark as done',
      comments: 'Comments', noComments: 'No comments', commentPlaceholder: 'Write a comment…', addComment: 'Comment',
      confirmDeleteComment: 'Delete this comment?', me: 'Me', author: 'Your name (comment author)',
      justNow: 'just now', minutesAgo: '{n} min ago', hoursAgo: '{n} h ago', daysAgo: '{n} d ago',
      timeTracking: 'Time tracking', startTimer: 'Start timer', stopTimer: 'Stop', timerRunning: 'Timer running',
      totalTime: 'Time spent', estimated: 'Estimated hours', manualEntry: 'Manual entry', hoursShort: 'h', minutesShort: 'min',
      note: 'Note (optional)', timeEntries: 'Entries', manualLabel: 'manual', timerLabel: 'timer',
      badDuration: 'Enter a valid duration (1 min to 1,000 h).', confirmDeleteEntry: 'Delete this time entry?',
      saveFirst: 'Save the task first to add comments and track time.',
      timersRunning: '{n} timer(s) running',
      category: 'Category', categories: 'Categories', noCategory: 'No category', allCategories: 'All categories',
      newCategory: 'New category', confirmDeleteCategory: 'Delete this category? It will be removed from tasks.',
      tags: 'Tags', tag: 'Tag', allTags: 'All tags', newTag: 'New tag', addTagPh: 'New tag…',
      confirmDeleteTag: 'Delete this tag? It will be removed from tasks.', tooManyTags: '20 tags max per task.',
      health: 'Health', allHealth: 'All health', hNone: 'Not set', hgood: 'On track', hrisk: 'At risk', hblocked: 'Stalled',
      customFields: 'Custom fields', newField: 'New field', fieldType: 'Type', fieldOptions: 'Choices (comma-separated)',
      cftext: 'Text', cfnumber: 'Number', cfdate: 'Date', cfcheckbox: 'Checkbox', cfselect: 'Choice list',
      confirmDeleteField: 'Delete this field? Its values will be erased from all tasks.', yes: 'Yes', no: 'No',
      oldValue: '(old value)', moveUp: 'Move up', moveDown: 'Move down', customize: 'Customisation',
      noItems: 'No items.', duplicateName: 'This name already exists.', byCategory: 'By category', byHealth: 'Health of open tasks',
      timeSpentTotal: 'Time spent (total)', usedOfEstimate: '{p} % of estimate', badNumber: 'Invalid number: {f}',
      sync_ok: '✓ Saved', sync_pending: '… Saving', sync_error: '⚠ Not saved', readOnly: 'Read only',
      readOnlyMsg: 'You only have read access to this document: changes are not saved.',
      syncError: 'Grist refused the change (permissions or access rules). The display was reset to the document state.',
      members: 'Members', newMember: 'New member', addMe: 'Add me', noMembers: 'No members. Add the people tasks can be assigned to (Customisation tab).',
      confirmDeleteMember: 'Delete this member? They will be removed from their tasks.', email: 'Email',
      memberEmailHint: 'Use the email of the person\u2019s Grist account: it identifies “My tasks” and comment authors.',
      badEmail: 'Invalid email address.', allAssignees: 'All assignees', myTasks: 'My tasks', unassigned: 'Unassigned',
      uploadError: 'Upload failed:', downloadError: 'Attachment download failed.',
      prefsLocal: 'Language and Gantt settings are specific to this browser.', identity: 'Identity', connectedAs: 'Signed in as',
      access_owners: 'owner', access_editors: 'editor', access_viewers: 'viewer', access_unknown: 'unknown rights',
      identityUnknown: 'Unknown identity: the widget runs read-only.', notMember: 'You are not in the members list: add yourself in Customisation to use “My tasks”.',
      exports: 'Exports', reloadNow: 'Reload the document', gristBackup: 'For a full backup, download the document from Grist.',
      noGrist: 'This widget must be opened in Grist (custom widget).', connecting: 'Connecting to the Grist document…',
      needFull: 'The widget needs full document access: grant it in the right panel (Widget → Access).',
      setupBtn: 'Create the tables', upgradeTitle: 'Update the structure', upgradeText: 'Some items are missing in the document:',
      upgradeBtn: 'Add the missing items', setupError: 'Failed: check that you are an owner or editor of the document.'
    }
  };
  let lang = 'fr';
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.fr[k] || k;
  // Substitution de {x} : texte seulement, inséré ensuite via textContent
  const tf = (k, vars) => t(k).replace(/\{(\w+)\}/g, (m, n) => (vars && n in vars ? String(vars[n]) : m));
  function resolveLang(pref) {
    if (pref === 'fr' || pref === 'en') return pref;
    return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  }

  /* ===================== 2. Utilitaires ===================== */
  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v === undefined || v === null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = String(v);
        else if (k === 'style') Object.assign(el.style, v);
        else if (k === 'dataset') Object.assign(el.dataset, v);
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'value') el.value = v;
        else if (k === 'checked' || k === 'disabled' || k === 'selected' || k === 'required' || k === 'multiple') el[k] = !!v;
        else el.setAttribute(k, v === true ? '' : String(v));
      }
    }
    appendKids(el, children);
    return el;
  }
  function appendKids(el, kids) {
    for (const c of kids) {
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) appendKids(el, c);
      else if (c instanceof Node) el.appendChild(c);
      else el.appendChild(document.createTextNode(String(c)));
    }
  }
  const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); };
  // Identifiant provisoire d'un élément pas encore créé dans Grist (« n » + 20 hexadécimaux)
  function uid() {
    const a = new Uint8Array(10); crypto.getRandomValues(a);
    return 'n' + Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  function option(value, label, selected) { return h('option', { value, selected: selected === value, text: label }); }

  // Dates au format AAAA-MM-JJ, calculs en UTC pour éviter les décalages d'heure d'été
  const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
  function validDate(s) {
    if (typeof s !== 'string') return '';
    const m = DATE_RE.exec(s); if (!m) return '';
    const y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1900 || y > 2200) return '';
    const dt = new Date(Date.UTC(y, mo - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? s : '';
  }
  const toUTC = (s) => { const m = DATE_RE.exec(s); return Date.UTC(+m[1], +m[2] - 1, +m[3]); };
  const DAY = 86400000;
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function addDays(s, n) {
    const d = new Date(toUTC(s) + n * DAY);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function fmtDate(s) {
    if (!s) return '';
    return new Date(toUTC(s)).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  function isoWeek(ms) {
    const d = new Date(ms); const day = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - day + 3);
    const firstThu = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
    return 1 + Math.round(((d - firstThu) / DAY - 3 + ((firstThu.getUTCDay() + 6) % 7)) / 7);
  }
  function fmtSize(n) {
    if (n < 1024) return n + ' o';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' Ko';
    return (n / 1048576).toFixed(1) + ' Mo';
  }

  /* ===================== 3. Validation des données ===================== */
  const STATUSES = ['todo', 'doing', 'done'];
  const PRIORITIES = ['low', 'medium', 'high'];
  const COLOR_RE = /^#[0-9a-fA-F]{6}$/;
  const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
  const MAX_FILE = 20 * 1024 * 1024;
  const PALETTE = ['#2f5bd3', '#1e8e5a', '#c98a00', '#8e44ad', '#c0392b', '#16a2b8', '#6d4c41', '#5d6678'];

  const str = (v, max) => (typeof v === 'string' ? v : (typeof v === 'number' ? String(v) : '')).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max);
  const oneOf = (v, list, def) => (list.includes(v) ? v : def);
  const FORBIDDEN_KEYS = ['__proto__', 'constructor', 'prototype'];
  const okId = (v) => typeof v === 'string' && ID_RE.test(v) && !FORBIDDEN_KEYS.includes(v);
  const idOr = (v) => (okId(v) ? v : uid());
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const color = (v, i) => (typeof v === 'string' && COLOR_RE.test(v) ? v.toLowerCase() : PALETTE[i % PALETTE.length]);
  const intIn = (v, min, max, def) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= min && n <= max ? n : def; };
  const arr = (v) => (Array.isArray(v) ? v : []);

  // Pièce jointe : référence vers une pièce jointe stockée par Grist (le fichier reste chez Grist)
  function normAttachment(a) {
    if (!a || typeof a !== 'object') return null;
    const n = intIn(a.id, 1, 1e12, 0); if (!n) return null;
    return { id: String(n), name: str(a.name, 200).replace(/[\\/:*?"<>|\u0000-\u001F]/g, '_') || 'fichier', size: intIn(a.size, 0, 1e12, 0) };
  }
  const EMAIL_RE = /^[^\s@<>"',;]{1,100}@[^\s@<>"',;]{1,100}\.[^\s@<>"',;]{2,40}$/;
  function normMember(m, uniq) {
    if (!m || typeof m !== 'object') return null;
    const email = str(m.email, 200).trim().toLowerCase();
    return { id: uniq(m.id), name: str(m.name, 120).trim() || email || '?', email: EMAIL_RE.test(email) ? email : '' };
  }
  // Responsables : identifiants de membres existants, sans doublon, 10 au plus
  function normMemberIds(v, mids) {
    return [...new Set(arr(v).filter((id) => typeof id === 'string' && mids.has(id)))].slice(0, 10);
  }
  /* ----- Sous-tâches (modèle repris de la table PM_Subtasks du widget) ----- */
  const RECURRENCES = ['none', 'daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'];
  const REC_COUNT = { daily: 7, weekly: 4, biweekly: 4, monthly: 3, quarterly: 4, yearly: 3 };   // comme le widget
  const ST_TYPES = ['subtask', 'milestone'];
  const MAX_SUBTASKS = 500;
  function hoursIn(v) {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 && n <= 100000 ? Math.round(n * 100) / 100 : null;
  }
  // Vrai si « id bloquée par blocker » créerait une boucle de dépendances
  function createsCycle(list, id, blocker) {
    const seen = new Set();
    let cur = blocker;
    while (cur) {
      if (cur === id || seen.has(cur)) return true;
      seen.add(cur);
      const n = list.find((x) => x.id === cur);
      cur = n ? n.blockedBy : '';
    }
    return false;
  }
  function fixBlockers(list) {
    const ids = new Set(list.map((x) => x.id));
    list.forEach((x) => { if (!ids.has(x.blockedBy) || x.blockedBy === x.id) x.blockedBy = ''; });
    list.forEach((x) => {
      if (!x.blockedBy) return;
      const b = x.blockedBy; x.blockedBy = '';
      if (!createsCycle(list, x.id, b)) x.blockedBy = b;
    });
  }
  // Membres connus (y compris ceux pas encore enregistrés), pour valider les responsables
  const curMemberIds = () => new Set(S ? S.members.map((m) => m.id) : []);
  function normSubtask(o, uniq, mids) {
    const type = oneOf(o.type, ST_TYPES, 'subtask');
    let start = validDate(o.start), due = validDate(o.due);
    if (type === 'milestone') start = '';           // un jalon = une seule date (l'échéance)
    if (start && due && due < start) { const t0 = start; start = due; due = t0; }
    return {
      id: uniq(o.id), title: str(o.title, 300).trim() || '?', description: str(o.description, 5000),
      status: oneOf(o.status, STATUSES, 'todo'), priority: oneOf(o.priority, PRIORITIES, 'medium'),
      assigneeIds: normMemberIds(o.assigneeIds, mids || curMemberIds()), start, due, hours: hoursIn(o.hours),
      recurrence: oneOf(o.recurrence, RECURRENCES, 'none'), type,
      blockedBy: typeof o.blockedBy === 'string' && ID_RE.test(o.blockedBy) ? o.blockedBy : '',
      archived: o.archived === true, createdAt: intIn(o.createdAt, 0, 1e14, Date.now())
    };
  }
  function normSubtasks(list, uniq, mids) {
    const out = arr(list).slice(0, MAX_SUBTASKS).filter((o) => o && typeof o === 'object').map((o) => normSubtask(o, uniq, mids));
    fixBlockers(out);
    return out;
  }
  function normTplSubtasks(v) {
    const list = Array.isArray(v) ? v : (typeof v === 'string' ? v.split(/\r?\n/) : []);
    return list.slice(0, 200).map((x) => str(x, 300).trim()).filter(Boolean).slice(0, 100);
  }
  const stDone = (st) => st.status === 'done';
  // Tri du widget : échéance croissante (sans date en dernier), puis ordre de création
  function sortedSubs(task, archived) {
    return task.subtasks.map((st, i) => [st, i]).filter(([st]) => st.archived === !!archived)
      .sort((a, b) => {
        const da = a[0].due, db = b[0].due;
        if (da && db && da !== db) return da < db ? -1 : 1;
        if (da && !db) return -1;
        if (!da && db) return 1;
        return a[1] - b[1];
      }).map((x) => x[0]);
  }
  const blockerOf = (task, st) => (st.blockedBy ? task.subtasks.find((x) => x.id === st.blockedBy) || null : null);
  const isBlocked = (task, st) => { const b = blockerOf(task, st); return !!b && !stDone(b); };
  // Avancement : part des sous-tâches (non archivées) terminées ; sinon d'après le statut, comme le widget
  function progressOf(task) {
    const subs = sortedSubs(task, false);
    if (!subs.length) return task.status === 'done' ? 100 : task.status === 'doing' ? 50 : 10;
    return Math.round(subs.filter(stDone).length / subs.length * 100);
  }
  function addMonthsClamped(s, n) {
    const m = DATE_RE.exec(s); const y = +m[1], mo = +m[2] - 1 + n, d = +m[3];
    const ty = y + Math.floor(mo / 12), tm = ((mo % 12) + 12) % 12;
    const last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
    return ty + '-' + String(tm + 1).padStart(2, '0') + '-' + String(Math.min(d, last)).padStart(2, '0');
  }
  function shiftDate(s, rec, i) {
    switch (rec) {
      case 'daily': return addDays(s, i);
      case 'weekly': return addDays(s, 7 * i);
      case 'biweekly': return addDays(s, 14 * i);
      case 'quarterly': return addMonthsClamped(s, 3 * i);
      case 'yearly': return addMonthsClamped(s, 12 * i);
      default: return addMonthsClamped(s, i);
    }
  }
  // Crée les prochaines occurrences d'une sous-tâche récurrente (même nombre que le widget)
  function occurrencesOf(st) {
    if (st.recurrence === 'none') return [];
    const base = st.due || todayStr();
    const span = st.start && st.due ? Math.round((toUTC(st.due) - toUTC(st.start)) / DAY) : null;
    const out = [];
    for (let i = 1; i <= REC_COUNT[st.recurrence]; i++) {
      const due = shiftDate(base, st.recurrence, i);
      out.push({ ...st, id: uid(), assigneeIds: st.assigneeIds.slice(), status: 'todo', due, start: span !== null ? addDays(due, -span) : '',
        blockedBy: '', archived: false, createdAt: Date.now() });
    }
    return out;
  }

  /* ----- Commentaires, temps, catégories, tags, météo, champs personnalisés ----- */
  const HEALTHS = ['good', 'risk', 'blocked'];                       // comme le widget
  const HEALTH_EMOJI = { good: '☀️', risk: '☁️', blocked: '⛈️' };
  const CF_TYPES = ['text', 'number', 'date', 'checkbox', 'select'];
  const MAX_COMMENTS = 2000, MAX_ENTRIES = 5000, MAX_TAGS_PER_TASK = 20, MAX_ENTRY_S = 1000 * 3600;
  function normOptions(v) {
    const list = Array.isArray(v) ? v : (typeof v === 'string' ? v.split(',') : []);
    const out = [];
    for (const o of list.slice(0, 200)) { const x = str(o, 100).trim(); if (x && !out.includes(x)) out.push(x); if (out.length >= 50) break; }
    return out;
  }
  function normField(f, uniq) {
    const type = oneOf(f.type, CF_TYPES, 'text');
    return { id: uniq(f.id), name: str(f.name, 80).trim() || '?', type, options: type === 'select' ? normOptions(f.options) : [] };
  }
  // Valeur d'un champ personnalisé, ramenée au format de son type ('' = vide)
  function normCfValue(field, v) {
    if (v === null || v === undefined) return '';
    switch (field.type) {
      case 'number': { if (v === '') return ''; const n = Number(v); return Number.isFinite(n) && Math.abs(n) < 1e15 ? String(n) : ''; }
      case 'date': return validDate(v);
      case 'checkbox': return v === true || v === 'true' || v === '1' ? 'true' : (v === false || v === 'false' || v === '0' ? 'false' : '');
      case 'select': return str(v, 100).trim();       // une ancienne valeur hors liste est conservée
      default: return str(v, 1000);
    }
  }
  function normCustom(v, fields) {
    const out = Object.create(null);
    if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
    fields.forEach((f) => { if (own(v, f.id)) { const x = normCfValue(f, v[f.id]); if (x !== '') out[f.id] = x; } });
    return out;
  }
  function normComment(c, uniq) {
    if (!c || typeof c !== 'object') return null;
    const text = str(c.text, 5000).trim(); if (!text) return null;
    return { id: uniq(c.id), author: str(c.author, 200).trim().toLowerCase(), authorName: str(c.authorName, 120).trim(), text, at: intIn(c.at, 0, 1e14, Date.now()) };
  }
  function normEntry(e, uniq) {
    if (!e || typeof e !== 'object') return null;
    const duration = intIn(e.duration, 1, MAX_ENTRY_S, 0); if (!duration) return null;
    const end = intIn(e.end, 0, 1e14, Date.now());
    return { id: uniq(e.id), start: end - duration * 1000, end, duration, note: str(e.note, 500).trim(), manual: e.manual === true,
      user: str(e.user, 200).trim().toLowerCase(), userName: str(e.userName, 120).trim() };
  }
  const totalTime = (task) => task.timeEntries.reduce((a, e) => a + e.duration, 0) + (task.timerStart ? Math.max(0, Math.floor((Date.now() - task.timerStart) / 1000)) : 0);
  function fmtDur(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60);
    return hh ? hh + ' h ' + String(mm).padStart(2, '0') + ' min' : mm + ' min';
  }
  function fmtDurShort(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    if (sec > 0 && sec < 60) return sec + 's';
    const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60);
    return hh ? hh + 'h' + (mm ? String(mm).padStart(2, '0') : '') : mm + 'm';
  }
  function timeAgo(ms) {
    const d = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (d < 60) return t('justNow');
    if (d < 3600) return tf('minutesAgo', { n: Math.floor(d / 60) });
    if (d < 86400) return tf('hoursAgo', { n: Math.floor(d / 3600) });
    return tf('daysAgo', { n: Math.floor(d / 86400) });
  }
  const fmtDateTime = (ms) => new Date(ms).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });

  function normalize(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const seen = new Set();
    const uniq = (id) => { let x = idOr(id); while (seen.has(x)) x = uid(); seen.add(x); return x; };
    const projects = arr(r.projects).slice(0, 500).filter((p) => p && typeof p === 'object').map((p, i) => ({
      id: uniq(p.id), name: str(p.name, 120) || '?', color: color(p.color, i), description: str(p.description, 2000)
    }));
    const pids = new Set(projects.map((p) => p.id));
    const members = arr(r.members).slice(0, 2000).map((m) => normMember(m, uniq)).filter(Boolean);
    const mids = new Set(members.map((m) => m.id));
    const categories = arr(r.categories).slice(0, 200).filter((c) => c && typeof c === 'object').map((c, i) => ({
      id: uniq(c.id), name: str(c.name, 80).trim() || '?', color: color(c.color, i) }));
    const tags = arr(r.tags).slice(0, 500).filter((c) => c && typeof c === 'object').map((c, i) => ({
      id: uniq(c.id), name: str(c.name, 60).trim() || '?', color: color(c.color, i + 3) }));
    const customFields = arr(r.customFields).slice(0, 50).filter((f) => f && typeof f === 'object').map((f) => normField(f, uniq));
    const cids = new Set(categories.map((c) => c.id)), tids = new Set(tags.map((c) => c.id));
    const now = Date.now();
    const tasks = arr(r.tasks).slice(0, 20000).filter((x) => x && typeof x === 'object').map((x) => {
      let start = validDate(x.start), due = validDate(x.due);
      if (start && due && toUTC(due) < toUTC(start)) { const s = start; start = due; due = s; }
      return {
        id: uniq(x.id), projectId: pids.has(x.projectId) ? x.projectId : '',
        title: str(x.title, 300) || '?', description: str(x.description, 10000),
        status: oneOf(x.status, STATUSES, 'todo'), priority: oneOf(x.priority, PRIORITIES, 'medium'),
        assigneeId: mids.has(x.assigneeId) ? x.assigneeId : '', start, due,
        attachments: arr(x.attachments).slice(0, 100).map(normAttachment).filter(Boolean),
        subtasks: normSubtasks(x.subtasks, uniq, mids),
        categoryId: cids.has(x.categoryId) ? x.categoryId : '',
        tagIds: [...new Set(arr(x.tagIds).filter((id) => typeof id === 'string' && tids.has(id)))].slice(0, MAX_TAGS_PER_TASK),
        health: oneOf(x.health, HEALTHS, ''),
        estHours: hoursIn(x.estHours),
        custom: normCustom(x.custom, customFields),
        comments: arr(x.comments).slice(0, MAX_COMMENTS).map((c) => normComment(c, uniq)).filter(Boolean),
        timeEntries: arr(x.timeEntries).slice(0, MAX_ENTRIES).map((e) => normEntry(e, uniq)).filter(Boolean),
        // Mon chronomètre en cours sur cette tâche : départ plausible (passé, moins d'un an)
        ...(x.timer && typeof x.timer === 'object' && okId(x.timer.id) && Number.isInteger(x.timer.start) && x.timer.start <= now + 60000 && x.timer.start > now - 366 * DAY
          ? { timerStart: x.timer.start, timerId: x.timer.id } : { timerStart: null, timerId: '' }),
        createdBy: str(x.createdBy, 200), createdAt: intIn(x.createdAt, 0, 1e14, 0)
      };
    });
    const templates = arr(r.templates).slice(0, 500).filter((x) => x && typeof x === 'object').map((x) => ({
      id: uniq(x.id), name: str(x.name, 120) || '?', title: str(x.title, 300), description: str(x.description, 10000),
      priority: oneOf(x.priority, PRIORITIES, 'medium'), durationDays: intIn(x.durationDays, 0, 3650, 5),
      subtasks: normTplSubtasks(x.subtasks)
    }));
    const s = r.settings && typeof r.settings === 'object' ? r.settings : {};
    const settings = {
      lang: oneOf(s.lang, ['auto', 'fr', 'en'], 'auto'),
      ganttZoom: oneOf(s.ganttZoom, ['day', 'week', 'month', 'year'], 'week'),
      ganttYear: intIn(s.ganttYear, 1900, 2200, new Date().getFullYear())
    };
    return { version: 1, members, projects, categories, tags, customFields, tasks, templates, settings };
  }

  /* ===================== 4. Grist : tables, lecture, écriture ===================== */
  // Adresse de l'instance Grist : remplacée à la construction (build.py --instance …).
  // Le jeton d'accès de Grist n'est jamais envoyé ailleurs.
  const INSTANCE = 'https://grist.numerique.gouv.fr';
  const T = {
    members: 'GP_Membres', projects: 'GP_Projets', categories: 'GP_Categories', tags: 'GP_Tags', fields: 'GP_Champs',
    templates: 'GP_Modeles', tasks: 'GP_Taches', subtasks: 'GP_Sous_taches', comments: 'GP_Commentaires', time: 'GP_Temps', me: 'GP_Moi'
  };
  // Valeurs lisibles stockées dans les colonnes « Choix » de Grist
  const LABELS = {
    status: { todo: 'À faire', doing: 'En cours', done: 'Terminé' },
    priority: { low: 'Basse', medium: 'Moyenne', high: 'Haute' },
    health: { good: 'Avance bien', risk: 'Risque', blocked: 'Arrêtée' },
    stType: { subtask: 'Sous-tâche', milestone: 'Jalon' },
    recurrence: { none: 'Aucune', daily: 'Quotidienne', weekly: 'Hebdomadaire', biweekly: 'Toutes les 2 semaines', monthly: 'Mensuelle', quarterly: 'Trimestrielle', yearly: 'Annuelle' },
    cfType: { text: 'Texte', number: 'Nombre', date: 'Date', checkbox: 'Case à cocher', select: 'Liste' }
  };
  const toLabel = (kind, code) => LABELS[kind][code] || '';
  function fromLabel(kind, v) {
    if (typeof v !== 'string') return '';
    for (const [c, l] of Object.entries(LABELS[kind])) if (v === l || v === c) return c;
    return '';
  }
  const choices = (kind) => ({ widgetOptions: JSON.stringify({ choices: Object.values(LABELS[kind]) }) });
  const TZ = 'Europe/Paris';
  // Les colonnes « formula » sont des formules de déclenchement : Grist les calcule lui-même
  // à la création de la ligne (identité de l'utilisateur, date) ; le widget ne les écrit jamais.
  const SCHEMA = [
    [T.members, [['Nom', 'Text'], ['Email', 'Text']]],
    [T.projects, [['Nom', 'Text'], ['Couleur', 'Text'], ['Description', 'Text']]],
    [T.categories, [['Nom', 'Text'], ['Couleur', 'Text']]],
    [T.tags, [['Nom', 'Text'], ['Couleur', 'Text']]],
    [T.fields, [['Nom', 'Text'], ['Type', 'Choice', choices('cfType')], ['Choix', 'Text'], ['Ordre', 'Numeric']]],
    [T.templates, [['Nom', 'Text'], ['Titre', 'Text'], ['Description', 'Text'], ['Priorite', 'Choice', choices('priority')], ['Duree_jours', 'Int'], ['Sous_taches', 'Text']]],
    [T.tasks, [['Titre', 'Text'], ['Description', 'Text'], ['Projet', 'Ref:' + T.projects], ['Statut', 'Choice', choices('status')],
      ['Priorite', 'Choice', choices('priority')], ['Responsable', 'Ref:' + T.members], ['Debut', 'Date'], ['Echeance', 'Date'],
      ['Categorie', 'Ref:' + T.categories], ['Tags', 'RefList:' + T.tags], ['Meteo', 'Choice', choices('health')], ['Heures_estimees', 'Numeric'],
      ['Champs_perso', 'Text'], ['Pieces_jointes', 'Attachments'],
      ['Cree_par', 'Text', { formula: 'user.Email' }], ['Cree_le', 'DateTime:' + TZ, { formula: 'NOW()' }]]],
    [T.subtasks, [['Tache', 'Ref:' + T.tasks], ['Titre', 'Text'], ['Description', 'Text'], ['Statut', 'Choice', choices('status')],
      ['Priorite', 'Choice', choices('priority')], ['Responsables', 'RefList:' + T.members], ['Debut', 'Date'], ['Echeance', 'Date'],
      ['Heures', 'Numeric'], ['Recurrence', 'Choice', choices('recurrence')], ['Type', 'Choice', choices('stType')],
      ['Bloquee_par', 'Ref:' + T.subtasks], ['Archivee', 'Bool']]],
    [T.comments, [['Tache', 'Ref:' + T.tasks], ['Texte', 'Text'], ['Auteur', 'Text', { formula: 'user.Email' }],
      ['Auteur_nom', 'Text', { formula: 'user.Name' }], ['Date', 'DateTime:' + TZ, { formula: 'NOW()' }]]],
    [T.time, [['Tache', 'Ref:' + T.tasks], ['Utilisateur', 'Text', { formula: 'user.Email' }], ['Utilisateur_nom', 'Text', { formula: 'user.Name' }],
      ['Debut', 'DateTime:' + TZ], ['Fin', 'DateTime:' + TZ], ['Duree_s', 'Int'], ['Note', 'Text'], ['Manuel', 'Bool']]],
    [T.me, [['Email', 'Text', { formula: 'user.Email' }], ['Nom', 'Text', { formula: 'user.Name' }], ['Acces', 'Text', { formula: 'user.Access' }]]]
  ];
  const colInfo = ([id, type, extra]) => Object.assign({ id, type, isFormula: false }, extra || {});
  // Une référence vers la table en cours de création est ajoutée après la table

  // Ce qui manque dans le document : tables entières ou colonnes
  async function missingSchema() {
    const tables = await grist.docApi.listTables();
    const out = [];
    for (const [table, cols] of SCHEMA) {
      if (!tables.includes(table)) { out.push({ table, cols: null }); continue; }
      const data = await grist.docApi.fetchTable(table);
      const have = new Set(Object.keys(data || {}));
      const miss = cols.filter((c) => !have.has(c[0]));
      if (miss.length) out.push({ table, cols: miss });
    }
    return out;
  }
  // Tables « brutes » (AddRawTable) : aucune page n'est ajoutée au menu du document ;
  // elles restent visibles dans « Données source ». AddRawTable crée trois colonnes vides
  // (A, B, C), retirées une fois les vraies colonnes ajoutées.
  async function createSchema(missing) {
    const tables = [], cols = [], cleanup = [];
    for (const m of missing) {
      const def = SCHEMA.find((x) => x[0] === m.table)[1];
      if (!m.cols) {
        tables.push(['AddRawTable', m.table]);
        def.forEach((c) => cols.push(['AddColumn', m.table, c[0], colInfo(c)]));
        ['A', 'B', 'C'].forEach((x) => cleanup.push(['RemoveColumn', m.table, x]));
      } else m.cols.forEach((c) => cols.push(['AddColumn', m.table, c[0], colInfo(c)]));
    }
    if (tables.length) await grist.docApi.applyUserActions(tables);
    if (cols.length) await grist.docApi.applyUserActions(cols);
    if (cleanup.length) await grist.docApi.applyUserActions(cleanup);
  }

  // ---------- Décodage des valeurs Grist ----------
  const rowsOf = (data) => {
    if (!data || !Array.isArray(data.id)) return [];
    const keys = Object.keys(data);
    return data.id.map((id, i) => { const r = Object.create(null); keys.forEach((k) => { r[k] = Array.isArray(data[k]) ? data[k][i] : undefined; }); return r; });
  };
  function secOf(v) {   // date ou date-heure Grist → secondes
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (Array.isArray(v) && (v[0] === 'd' || v[0] === 'D') && typeof v[1] === 'number') return v[1];
    if (v instanceof Date && !isNaN(v)) return v.getTime() / 1000;
    if (typeof v === 'string' && validDate(v.slice(0, 10))) return toUTC(v.slice(0, 10)) / 1000;
    return null;
  }
  const dateOf = (v) => { const s = secOf(v); if (s === null) return ''; const d = new Date(s * 1000); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
  const msOf = (v) => { const s = secOf(v); return s === null || s <= 0 ? null : Math.round(s * 1000); };
  const dateSec = (s) => (s ? toUTC(s) / 1000 : null);
  const idNum = (v) => (Number.isInteger(v) && v > 0 ? v : (Array.isArray(v) && v[0] === 'R' && Number.isInteger(v[2]) && v[2] > 0 ? v[2] : 0));
  const refOf = (pre, v) => { const n = idNum(v); return n ? pre + n : ''; };
  function listOf(v) {
    if (Array.isArray(v) && v[0] === 'L') return v.slice(1);
    if (Array.isArray(v) && v[0] === 'r' && Array.isArray(v[2])) return v[2];
    if (Array.isArray(v)) return v;
    return [];
  }
  const numOrNull = (v) => (typeof v === 'number' && Number.isFinite(v) && v !== 0 ? v : null);
  function jsonObj(v) { if (typeof v !== 'string' || v.length > 100000) return {}; try { const o = JSON.parse(v); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }

  // ---------- Identité de l'utilisateur ----------
  // Grist calcule lui-même Email, Nom et Accès (formules de déclenchement) sur la ligne
  // que l'on crée ; on la relit puis on la supprime. Un lecteur ne peut pas créer de ligne :
  // le widget passe alors en lecture seule.
  let me = null, readOnly = false;
  async function whoAmI() {
    try {
      const res = await grist.docApi.applyUserActions([['AddRecord', T.me, null, {}]]);
      const rowId = res && res.retValues && res.retValues[0];
      const r = rowsOf(await grist.docApi.fetchTable(T.me)).find((x) => x.id === rowId);
      await grist.docApi.applyUserActions([['RemoveRecord', T.me, rowId]]).catch(() => {});
      if (!r) return null;
      return { email: str(r.Email, 200).trim().toLowerCase(), name: str(r.Nom, 120).trim(), access: str(r.Acces, 20) };
    } catch (e) { return null; }
  }

  // ---------- Lecture complète du document ----------
  let attMeta = new Map();      // id de pièce jointe Grist → { name, size }
  async function fetchAll() {
    const d = {};
    for (const [k, name] of Object.entries(T)) if (k !== 'me') d[k] = rowsOf(await grist.docApi.fetchTable(name));
    return d;
  }
  const attFailed = new Set();   // pièces jointes dont le nom n'a pas pu être obtenu (pas de nouvel essai)
  const metaOf = (o) => ({ name: str(o.fileName, 200), size: intIn(o.fileSize, 0, 1e12, 0) });
  async function loadAttMeta(ids) {
    const todo = () => ids.filter((id) => !attMeta.has(id) && !attFailed.has(id));
    if (!todo().length) return;
    try {   // 1. table des pièces jointes, par le canal Grist (sans réseau)
      rowsOf(await grist.docApi.fetchTable('_grist_Attachments')).forEach((r) => attMeta.set(r.id, metaOf(r)));
    } catch (e) { /* table non lisible */ }
    const rest = todo().slice(0, 100);
    if (!rest.length) return;
    // 2. Dès qu'il existe des règles d'accès, Grist masque cette table aux non-propriétaires,
    //    mais donne les métadonnées pièce par pièce à qui peut lire une cellule qui y renvoie.
    let tk;
    try { tk = await token(true); } catch (e) { return; }
    for (const id of rest) {
      try {
        const res = await fetch(tk.baseUrl + '/attachments/' + id + '?auth=' + encodeURIComponent(tk.token), { credentials: 'omit', headers: { 'X-Requested-With': 'XMLHttpRequest' } });
        const j = res.ok ? await res.json() : null;
        if (j && typeof j === 'object') attMeta.set(id, metaOf(j)); else attFailed.add(id);
      } catch (e) { attFailed.add(id); }
    }
  }
  function toRaw(d) {
    const byTask = (rows) => { const m = new Map(); rows.forEach((r) => { const k = idNum(r.Tache); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }); return m; };
    const subs = byTask(d.subtasks), coms = byTask(d.comments), times = byTask(d.time);
    const myEmail = me ? me.email : '';
    return {
      members: d.members.map((r) => ({ id: 'u' + r.id, name: r.Nom, email: r.Email })),
      projects: d.projects.map((r) => ({ id: 'p' + r.id, name: r.Nom, color: r.Couleur, description: r.Description })),
      categories: d.categories.map((r) => ({ id: 'c' + r.id, name: r.Nom, color: r.Couleur })),
      tags: d.tags.map((r) => ({ id: 'g' + r.id, name: r.Nom, color: r.Couleur })),
      customFields: d.fields.slice().sort((a, b) => (Number(a.Ordre) || 0) - (Number(b.Ordre) || 0) || a.id - b.id)
        .map((r) => ({ id: 'f' + r.id, name: r.Nom, type: fromLabel('cfType', r.Type) || 'text', options: r.Choix })),
      templates: d.templates.map((r) => ({ id: 'm' + r.id, name: r.Nom, title: r.Titre, description: r.Description, priority: fromLabel('priority', r.Priorite) || 'medium', durationDays: r.Duree_jours, subtasks: r.Sous_taches })),
      tasks: d.tasks.map((r) => {
        const myRun = (times.get(r.id) || []).filter((e) => !msOf(e.Fin) && msOf(e.Debut) && str(e.Utilisateur, 200).toLowerCase() === myEmail && myEmail)
          .sort((a, b) => b.id - a.id)[0];
        return {
          id: 't' + r.id, title: r.Titre, description: r.Description, projectId: refOf('p', r.Projet),
          status: fromLabel('status', r.Statut) || 'todo', priority: fromLabel('priority', r.Priorite) || 'medium',
          assigneeId: refOf('u', r.Responsable), start: dateOf(r.Debut), due: dateOf(r.Echeance),
          categoryId: refOf('c', r.Categorie), tagIds: listOf(r.Tags).map((v) => refOf('g', v)), health: fromLabel('health', r.Meteo),
          estHours: numOrNull(r.Heures_estimees), custom: jsonObj(r.Champs_perso),
          attachments: listOf(r.Pieces_jointes).filter((v) => Number.isInteger(v) && v > 0).map((v) => ({ id: String(v), name: (attMeta.get(v) || {}).name || ('fichier ' + v), size: (attMeta.get(v) || {}).size || 0 })),
          createdBy: r.Cree_par, createdAt: msOf(r.Cree_le) || 0,
          subtasks: (subs.get(r.id) || []).sort((a, b) => a.id - b.id).map((s) => ({
            id: 's' + s.id, title: s.Titre, description: s.Description, status: fromLabel('status', s.Statut) || 'todo',
            priority: fromLabel('priority', s.Priorite) || 'medium', assigneeIds: listOf(s.Responsables).map((v) => refOf('u', v)),
            start: dateOf(s.Debut), due: dateOf(s.Echeance), hours: numOrNull(s.Heures), recurrence: fromLabel('recurrence', s.Recurrence) || 'none',
            type: fromLabel('stType', s.Type) || 'subtask', blockedBy: refOf('s', s.Bloquee_par), archived: s.Archivee === true })),
          comments: (coms.get(r.id) || []).map((c) => ({ id: 'k' + c.id, text: c.Texte, author: c.Auteur, authorName: c.Auteur_nom, at: msOf(c.Date) || 0 })),
          timeEntries: (times.get(r.id) || []).filter((e) => msOf(e.Fin)).map((e) => ({
            id: 'e' + e.id, end: msOf(e.Fin), duration: e.Duree_s, note: e.Note, manual: e.Manuel === true, user: e.Utilisateur, userName: e.Utilisateur_nom })),
          timer: myRun ? { id: 'e' + myRun.id, start: msOf(myRun.Debut) } : null
        };
      })
    };
  }
  async function loadModel() {
    const d = await fetchAll();
    const attIds = [...new Set(d.tasks.flatMap((r) => listOf(r.Pieces_jointes)).filter((v) => Number.isInteger(v) && v > 0))];
    if (attIds.length) await loadAttMeta(attIds);
    const raw = toRaw(d);
    raw.settings = loadPrefs();
    return normalize(raw);       // même validation stricte que pour un import : n'importe qui peut écrire dans les tables
  }

  // ---------- Écriture : seules les différences sont envoyées ----------
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const isTmp = (id) => typeof id === 'string' && /^n[0-9a-f]{20}$/.test(id);
  const rowNum = (id) => (typeof id === 'string' && /^[a-z]\d{1,12}$/.test(id) ? Number(id.slice(1)) : 0);
  function ENTITIES() {
    return [
      { table: T.members, list: (s) => s.members, cols: (o) => ({ Nom: o.name, Email: o.email }) },
      { table: T.projects, list: (s) => s.projects, cols: (o) => ({ Nom: o.name, Couleur: o.color, Description: o.description }) },
      { table: T.categories, list: (s) => s.categories, cols: (o) => ({ Nom: o.name, Couleur: o.color }) },
      { table: T.tags, list: (s) => s.tags, cols: (o) => ({ Nom: o.name, Couleur: o.color }) },
      { table: T.fields, list: (s) => s.customFields, cols: (o, ref, i) => ({ Nom: o.name, Type: toLabel('cfType', o.type), Choix: o.options.join(', '), Ordre: i }) },
      { table: T.templates, list: (s) => s.templates, cols: (o) => ({ Nom: o.name, Titre: o.title, Description: o.description, Priorite: toLabel('priority', o.priority), Duree_jours: o.durationDays, Sous_taches: o.subtasks.join('\n') }) }
    ];
  }
  const TASK_E = { table: T.tasks, list: (s) => s.tasks, cols: (o, ref) => {
    const custom = {}; Object.keys(o.custom).forEach((k) => { const n = ref(k); if (n) custom['f' + n] = o.custom[k]; });
    return {
      Titre: o.title, Description: o.description, Projet: ref(o.projectId), Statut: toLabel('status', o.status), Priorite: toLabel('priority', o.priority),
      Responsable: ref(o.assigneeId), Debut: dateSec(o.start), Echeance: dateSec(o.due), Categorie: ref(o.categoryId),
      Tags: ['L', ...o.tagIds.map(ref).filter(Boolean)], Meteo: toLabel('health', o.health), Heures_estimees: o.estHours === null ? 0 : o.estHours,
      Champs_perso: Object.keys(custom).length ? JSON.stringify(custom) : '', Pieces_jointes: ['L', ...o.attachments.map((a) => Number(a.id)).filter((n) => Number.isInteger(n) && n > 0)]
    };
  } };
  const SUB_E = { table: T.subtasks, list: (s) => s.tasks.flatMap((x) => x.subtasks.map((st) => Object.assign({ _task: x.id }, st))),
    cols: (o, ref) => ({
      Tache: ref(o._task), Titre: o.title, Description: o.description, Statut: toLabel('status', o.status), Priorite: toLabel('priority', o.priority),
      Responsables: ['L', ...o.assigneeIds.map(ref).filter(Boolean)], Debut: dateSec(o.start), Echeance: dateSec(o.due), Heures: o.hours === null ? 0 : o.hours,
      Recurrence: toLabel('recurrence', o.recurrence), Type: toLabel('stType', o.type), Bloquee_par: ref(o.blockedBy), Archivee: o.archived }) };

  // Compare deux états et produit les actions Grist, en 4 temps (les références vers des
  // éléments nouveaux ne sont connues qu'une fois ceux-ci créés).
  async function pushChanges(base, cur) {
    const idMap = new Map();
    const ref = (id) => (isTmp(id) ? (idMap.get(id) || 0) : rowNum(id));
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const refBase = (id) => rowNum(id);
    const addPhase = async (ents, withoutBlocker) => {
      const acts = [], keys = [];
      ents.forEach((e) => e.list(cur).forEach((o, i) => {
        if (!isTmp(o.id)) return;
        const c = e.cols(o, ref, i); if (withoutBlocker) delete c.Bloquee_par;
        acts.push(['AddRecord', e.table, null, c]); keys.push(o.id);
      }));
      if (!acts.length) return;
      const res = await grist.docApi.applyUserActions(acts);
      const rv = (res && res.retValues) || [];
      keys.forEach((k, i) => { if (Number.isInteger(rv[i])) idMap.set(k, rv[i]); else throw new Error('Création refusée'); });
    };
    await addPhase(ENTITIES());
    await addPhase([TASK_E]);
    await addPhase([SUB_E], true);
    // Mises à jour (champ par champ) et suppressions
    const acts = [];
    const removals = [];
    [...ENTITIES(), TASK_E, SUB_E].forEach((e) => {
      const b = new Map(e.list(base).map((o, i) => [o.id, e.cols(o, refBase, i)]));
      const seen = new Set();
      e.list(cur).forEach((o, i) => {
        const c = e.cols(o, ref, i);
        if (isTmp(o.id)) {   // nouvelle sous-tâche : sa dépendance est posée maintenant
          if (e === SUB_E && c.Bloquee_par) acts.push(['UpdateRecord', e.table, idMap.get(o.id), { Bloquee_par: c.Bloquee_par }]);
          return;
        }
        seen.add(o.id);
        const old = b.get(o.id); if (!old) return;      // supprimé entre-temps par quelqu'un d'autre
        const diff = {}; Object.keys(c).forEach((k) => { if (!same(c[k], old[k])) diff[k] = c[k]; });
        if (Object.keys(diff).length) acts.push(['UpdateRecord', e.table, rowNum(o.id), diff]);
      });
      b.forEach((v, id) => { if (!seen.has(id)) removals.push([e.table, rowNum(id)]); });
    });
    // Une tâche supprimée emporte ses commentaires et son temps
    const goneTasks = new Set(removals.filter((r) => r[0] === T.tasks).map((r) => r[1]));
    if (goneTasks.size) {
      for (const tb of [T.comments, T.time, T.subtasks]) {
        rowsOf(await grist.docApi.fetchTable(tb)).forEach((r) => { if (goneTasks.has(idNum(r.Tache)) && !removals.some((x) => x[0] === tb && x[1] === r.id)) removals.push([tb, r.id]); });
      }
    }
    // Ordre : sous-tâches, tâches, puis le reste
    const order = [T.subtasks, T.comments, T.time, T.tasks];
    removals.sort((a, b) => (order.indexOf(a[0]) + 1 || 9) - (order.indexOf(b[0]) + 1 || 9));
    removals.forEach(([tb, id]) => acts.push(['RemoveRecord', tb, id]));
    if (acts.length) await grist.docApi.applyUserActions(acts);
    return idMap;
  }
  // Remplace partout les identifiants provisoires par ceux attribués par Grist
  function remapIds(obj, idMap, pre) {
    const tr = (v) => (isTmp(v) && idMap.has(v) ? pre(v) + idMap.get(v) : v);
    const walk = (o) => {
      if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) { if (typeof o[i] === 'string') o[i] = tr(o[i]); else if (o[i] && typeof o[i] === 'object') walk(o[i]); } return; }
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (typeof v === 'string') o[k] = tr(v); else if (v && typeof v === 'object') walk(v);
        if (isTmp(k) && idMap.has(k)) { o[tr(k)] = o[k]; delete o[k]; }
      }
    };
    walk(obj);
  }

  /* ===================== 5. État et synchronisation ===================== */
  let S = null;                 // état affiché
  let base = null;              // dernier état connu de Grist (référence des différences)
  const ui = { view: 'dashboard', q: '', project: '', status: '', priority: '', category: '', tag: '', health: '', assignee: '', sort: { key: 'due', dir: 1 }, openTable: new Set(), openGantt: new Set() };
  let dirty = false, syncing = null, syncTimer = null, syncState = 'ok';
  const root = () => document.getElementById('app');
  const dialogOpen = () => !!document.querySelector('dialog[open]');

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem('gp:prefs') || '{}') || {}; } catch (e) { return {}; }
  }
  function savePrefs() {
    try { localStorage.setItem('gp:prefs', JSON.stringify({ lang: S.settings.lang, ganttZoom: S.settings.ganttZoom, ganttYear: S.settings.ganttYear })); } catch (e) { /* stockage indisponible : réglages non conservés */ }
  }
  function setSyncState(s) {
    syncState = s;
    const el = document.getElementById('sync-state');
    if (el) { el.textContent = t('sync_' + s); el.className = 'sync sync-' + s; }
  }
  // Toute modification locale passe par ici ; l'envoi attend la fermeture des boîtes de dialogue
  function persist() {
    if (!S) return;
    savePrefs();
    dirty = true;
    if (readOnly) { toast(t('readOnlyMsg')); dirty = false; reload(true); return; }
    setSyncState('pending');
    clearTimeout(syncTimer);
    syncTimer = setTimeout(flush, 300);
  }
  async function flush() {
    if (!dirty || !S) return syncing;
    if (dialogOpen()) return syncing;       // reprise à la fermeture de la boîte de dialogue
    if (syncing) { await syncing; return flush(); }
    dirty = false;
    const snap = clone(S);
    setSyncState('pending');
    syncing = (async () => {
      try {
        const idMap = await pushChanges(base, snap);
        const pre = (tmp) => { for (const e of [['members', 'u'], ['projects', 'p'], ['categories', 'c'], ['tags', 'g'], ['customFields', 'f'], ['templates', 'm']]) if (snap[e[0]].some((o) => o.id === tmp)) return e[1];
          if (snap.tasks.some((x) => x.id === tmp)) return 't'; return 's'; };
        const prefixes = new Map([...idMap.keys()].map((k) => [k, pre(k)]));
        const pfx = (k) => prefixes.get(k);
        remapIds(snap, idMap, pfx); remapIds(S, idMap, pfx);
        ['project', 'category', 'tag', 'assignee'].forEach((k) => { if (isTmp(ui[k]) && idMap.has(ui[k])) ui[k] = pfx(ui[k]) + idMap.get(ui[k]); });
        for (const set of [ui.openTable, ui.openGantt]) [...set].forEach((k) => { if (isTmp(k) && idMap.has(k)) { set.delete(k); set.add('t' + idMap.get(k)); } });
        base = snap;
        setSyncState(dirty ? 'pending' : 'ok');
      } catch (e) {
        // Refus (droits, règles d'accès) ou conflit : on revient à l'état de Grist
        console.warn('Grist :', e && e.message);
        toast(t('syncError'));
        dirty = false;
        setSyncState('error');
        await reload(true);
      }
    })();
    await syncing; syncing = null;
    if (dirty) return flush();
    setTimeout(() => reload(), 400);        // relecture : valeurs calculées par Grist, modifications des autres
  }
  // Relit Grist ; ne remplace pas l'affichage pendant une saisie ou un envoi
  let reloading = false;
  async function reload(force) {
    if (!me && !readOnly) return;
    if (reloading || syncing || (!force && (dirty || dialogOpen()))) return;
    reloading = true;
    try {
      const fresh = await loadModel();
      if (!force && (dirty || dialogOpen() || syncing)) return;
      const changed = !S || JSON.stringify(fresh) !== JSON.stringify(S);
      S = fresh; base = clone(fresh);
      if (changed) startApp();
      if (syncState !== 'error' || force) setSyncState('ok');
    } catch (e) { setSyncState('error'); } finally { reloading = false; }
  }
  // Commentaires et temps : écrits immédiatement (comme dans le widget d'origine), puis relus
  async function liveAction(actions) {
    if (readOnly) { toast(t('readOnlyMsg')); return null; }
    try { return await grist.docApi.applyUserActions(actions); } catch (e) { toast(t('syncError')); return null; }
  }
  async function refreshLive(task) {
    const n = rowNum(task.id); if (!n) return;
    const d = { comments: rowsOf(await grist.docApi.fetchTable(T.comments)).filter((r) => idNum(r.Tache) === n),
      time: rowsOf(await grist.docApi.fetchTable(T.time)).filter((r) => idNum(r.Tache) === n) };
    const raw = toRaw({ members: [], projects: [], categories: [], tags: [], fields: [], templates: [], subtasks: [], comments: d.comments, time: d.time,
      tasks: [{ id: n, Titre: 'x' }] });
    const fresh = normalize(raw).tasks[0];
    task.comments = fresh.comments; task.timeEntries = fresh.timeEntries; task.timerStart = fresh.timerStart; task.timerId = fresh.timerId;
  }
  // Jeton d'accès à l'API REST de l'instance (pièces jointes), vérifié avant usage
  async function token(readOnlyTk) {
    const tk = await grist.docApi.getAccessToken({ readOnly: !!readOnlyTk });
    let u = null; try { u = new URL(tk && tk.baseUrl); } catch (e) { /* invalide */ }
    if (!u || u.origin !== INSTANCE || typeof tk.token !== 'string') throw new Error('Adresse Grist inattendue');
    return { token: tk.token, baseUrl: tk.baseUrl.replace(/\/+$/, '') };
  }
  // Firefox ouvre ou recherche le texte lâché hors d'une zone de dépôt : on l'en empêche
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => e.preventDefault());
  window.addEventListener('pagehide', () => { if (dirty) flush(); });

  function toast(msg) {
    const el = h('div', { class: 'toast', role: 'status', text: msg });
    document.body.appendChild(el); setTimeout(() => el.remove(), 3500);
  }

  /* ===================== 6. Démarrage dans Grist ===================== */
  function screen(title, text, button, onclick) {
    clear(root());
    const err = h('div', { class: 'err', role: 'alert' });
    const btn = button ? h('button', { type: 'button', class: 'primary', id: 'btn-setup', text: button, onclick: async () => {
      btn.disabled = true; err.textContent = t('working');
      try { await onclick(); } catch (e) { err.textContent = t('setupError'); btn.disabled = false; }
    } }) : null;
    root().appendChild(h('div', { class: 'lock' }, h('div', { class: 'box', id: 'screen' }, h('h1', { text: title }), h('p', { class: 'hint', text: text }), err, btn)));
  }

  /* ===================== 9. Coque de l'application ===================== */
  const VIEWS = ['dashboard', 'kanban', 'table', 'gantt', 'projects', 'templates', 'customize', 'settings'];
  let mainEl = null, toolbarEl = null;
  function startApp() {
    lang = resolveLang(S.settings.lang);
    document.documentElement.lang = lang;
    document.title = t('appTitle');
    clear(root());
    const nav = h('nav', { class: 'tabs', 'aria-label': 'Navigation' },
      VIEWS.map((v) => h('button', { type: 'button', dataset: { view: v }, 'aria-current': ui.view === v ? 'page' : null, text: t(v),
        onclick: () => { ui.view = v; startApp(); } })));
    const header = h('header', { class: 'top' },
      h('h1', { text: t('appTitle') }), nav, h('div', { class: 'spacer' }),
      (() => {
        const running = S.tasks.filter((x) => x.timerStart);
        return running.length ? h('button', { type: 'button', class: 'small timer-badge', id: 'timer-badge', title: running.map((x) => x.title).join(', '),
          'aria-label': tf('timersRunning', { n: running.length }), text: '⏱ ' + running.length + ' ●', onclick: () => taskDialog(running[0]) }) : null;
      })(),
      readOnly ? h('span', { class: 'badge-unlock', id: 'readonly-badge', text: '👁 ' + t('readOnly') }) : null,
      h('span', { id: 'sync-state', class: 'sync sync-' + syncState, role: 'status', text: t('sync_' + syncState) }),
      me ? h('span', { class: 'hint me', title: me.email, text: '👤 ' + (me.name || me.email) }) : null);
    toolbarEl = h('div', { class: 'toolbar' });
    mainEl = h('main', { id: 'main' });
    root().append(header, toolbarEl, mainEl);
    render();
  }
  function buildToolbar() {
    clear(toolbarEl);
    if (!['dashboard', 'kanban', 'table', 'gantt'].includes(ui.view)) { toolbarEl.classList.add('hidden'); return; }
    toolbarEl.classList.remove('hidden');
    const projSel = h('select', { 'aria-label': t('project'), onchange: (e) => { ui.project = e.target.value; render(); } },
      option('', t('allProjects'), ui.project), option('-', t('noProject'), ui.project),
      S.projects.map((p) => option(p.id, p.name, ui.project)));
    toolbarEl.append(projSel);
    if (ui.view !== 'dashboard') {
      const q = h('input', { type: 'search', placeholder: t('search'), 'aria-label': t('search'), value: ui.q, maxlength: 200 });
      q.addEventListener('input', () => { ui.q = q.value; renderBody(); });
      toolbarEl.append(q,
        h('select', { 'aria-label': t('status'), onchange: (e) => { ui.status = e.target.value; renderBody(); } },
          option('', t('allStatus'), ui.status), STATUSES.map((s) => option(s, t(s), ui.status))),
        h('select', { 'aria-label': t('priority'), onchange: (e) => { ui.priority = e.target.value; renderBody(); } },
          option('', t('allPrio'), ui.priority), PRIORITIES.map((p) => option(p, t(p), ui.priority))),
        S.categories.length ? h('select', { 'aria-label': t('category'), id: 'flt-category', onchange: (e) => { ui.category = e.target.value; renderBody(); } },
          option('', t('allCategories'), ui.category), option('-', t('noCategory'), ui.category), S.categories.map((c) => option(c.id, c.name, ui.category))) : null,
        S.members.length ? h('select', { 'aria-label': t('assignee'), id: 'flt-assignee', onchange: (e) => { ui.assignee = e.target.value; renderBody(); } },
          option('', t('allAssignees'), ui.assignee), myMemberId() ? option(myMemberId(), t('myTasks'), ui.assignee) : null, option('-', t('unassigned'), ui.assignee),
          S.members.filter((m) => m.id !== myMemberId()).map((m) => option(m.id, m.name, ui.assignee))) : null,
        S.tags.length ? h('select', { 'aria-label': t('tag'), id: 'flt-tag', onchange: (e) => { ui.tag = e.target.value; renderBody(); } },
          option('', t('allTags'), ui.tag), S.tags.map((c) => option(c.id, c.name, ui.tag))) : null,
        h('select', { 'aria-label': t('health'), id: 'flt-health', onchange: (e) => { ui.health = e.target.value; renderBody(); } },
          option('', t('allHealth'), ui.health), HEALTHS.map((k) => option(k, HEALTH_EMOJI[k] + ' ' + t('h' + k), ui.health)), option('-', t('hNone'), ui.health)),
        h('button', { type: 'button', class: 'primary', id: 'btn-new-task', text: '+ ' + t('newTask'), onclick: () => taskDialog(null) }));
    }
  }
  function render() { buildToolbar(); renderBody(); }
  function renderBody() {
    clear(mainEl);
    const fn = { dashboard: viewDashboard, kanban: viewKanban, table: viewTable, gantt: viewGantt, projects: viewProjects, templates: viewTemplates, customize: viewCustomize, settings: viewSettings }[ui.view];
    fn(mainEl);
  }

  const projById = (id) => S.projects.find((p) => p.id === id);
  const projName = (id) => (projById(id) || {}).name || t('noProject');
  function filtered(ignoreText) {
    const q = ignoreText ? '' : ui.q.trim().toLowerCase();
    return S.tasks.filter((x) => {
      if (ui.project === '-' && x.projectId) return false;
      if (ui.project && ui.project !== '-' && x.projectId !== ui.project) return false;
      if (ignoreText) return true;
      if (ui.status && x.status !== ui.status) return false;
      if (ui.priority && x.priority !== ui.priority) return false;
      if (ui.category === '-' ? x.categoryId : (ui.category && x.categoryId !== ui.category)) return false;
      if (ui.tag && !x.tagIds.includes(ui.tag)) return false;
      if (ui.assignee === '-' ? x.assigneeId : (ui.assignee && x.assigneeId !== ui.assignee)) return false;
      if (ui.health === '-' ? x.health : (ui.health && x.health !== ui.health)) return false;
      if (q) {
        const subTxt = x.subtasks.filter((st) => !st.archived).map((st) => st.title + ' ' + st.description + ' ' + st.assigneeIds.map(memberName).join(' ')).join(' ');
        const extra = [catName(x.categoryId, ''), ...x.tagIds.map(tagName), ...S.customFields.map((f) => cfText(f, x.custom[f.id])), ...x.comments.map((c) => c.text)].join(' ');
        const hay = (x.title + ' ' + x.description + ' ' + memberName(x.assigneeId) + ' ' + projName(x.projectId) + ' ' + subTxt + ' ' + extra).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }
  const isOverdue = (x) => x.status !== 'done' && x.due && x.due < todayStr();
  const memberById = (id) => S.members.find((m) => m.id === id);
  const memberName = (id) => (memberById(id) || {}).name || '';
  // Membre correspondant à l'utilisateur connecté (même adresse e-mail)
  const myMemberId = () => { const m = me && S.members.find((x) => x.email && x.email === me.email); return m ? m.id : ''; };
  // Choix de plusieurs membres (sous-tâches) : boutons à bascule
  function memberPicker(selected, id) {
    const box = h('div', { class: 'tagpick', id });
    const render = () => {
      clear(box);
      if (!S.members.length) box.append(h('span', { class: 'hint', text: t('noMembers') }));
      S.members.forEach((m) => {
        const on = selected.includes(m.id);
        box.append(h('button', { type: 'button', class: 'pill-btn' + (on ? ' on' : ''), dataset: { member: m.id }, 'aria-pressed': on ? 'true' : 'false',
          text: (on ? '✓ ' : '') + m.name, onclick: () => {
            if (on) selected.splice(selected.indexOf(m.id), 1); else if (selected.length < 10) selected.push(m.id);
            render();
          } }));
      });
    };
    render();
    return box;
  }
  const catById = (id) => S.categories.find((c) => c.id === id);
  const catName = (id, def) => (catById(id) || {}).name || (def === undefined ? t('noCategory') : def);
  const tagById = (id) => S.tags.find((c) => c.id === id);
  const tagName = (id) => (tagById(id) || {}).name || '';
  const healthText = (k) => (k ? HEALTH_EMOJI[k] + ' ' + t('h' + k) : '');
  // Valeur d'un champ personnalisé, en texte lisible
  function cfText(f, v) {
    if (v === undefined || v === '') return '';
    if (f.type === 'checkbox') return v === 'true' ? t('yes') : t('no');
    if (f.type === 'date') return fmtDate(v);
    return v;
  }
  function healthBadge(x) { return x.health ? h('span', { class: 'health', title: t('h' + x.health), 'aria-label': t('health') + ' : ' + t('h' + x.health), text: HEALTH_EMOJI[x.health] + ' ' }) : null; }
  function catBadge(x) {
    const c = catById(x.categoryId); if (!c) return null;
    return h('span', { class: 'cat', style: { color: c.color, borderColor: c.color }, text: c.name });
  }
  function tagChips(ids) {
    return ids.map((id) => { const c = tagById(id); return c ? h('span', { class: 'tagchip', style: { color: c.color, borderColor: c.color }, text: c.name }) : null; });
  }
  function touch(task) { task.updatedAt = Date.now(); persist(); }

  /* ===================== 10. Vues ===================== */
  function viewDashboard(m) {
    const list = filtered(true);
    const c = { todo: 0, doing: 0, done: 0 }; list.forEach((x) => { c[x.status]++; });
    const card = (num, lbl, cls) => h('div', { class: 'card' }, h('div', { class: 'num ' + (cls || ''), text: num }), h('div', { class: 'lbl', text: lbl }));
    m.append(h('div', { class: 'cards' },
      card(list.length, t('total')), card(c.todo, t('todo')), card(c.doing, t('doing')), card(c.done, t('done')),
      card(list.filter(isOverdue).length, t('overdue'), 'overdue'),
      card(list.filter((x) => x.priority === 'high' && x.status !== 'done').length, t('highOpen')),
      (() => { const all = list.flatMap((x) => sortedSubs(x, false)); return card(all.filter(stDone).length + '/' + all.length, t('subtasksDone')); })(),
      card(fmtDurShort(list.reduce((a, x) => a + totalTime(x), 0)), t('timeSpentTotal'))));

    const groups = [...S.projects.map((p) => ({ id: p.id, name: p.name, color: p.color })), { id: '', name: t('noProject'), color: '#5d6678' }];
    const secP = h('div', { class: 'section' }, h('h2', { text: t('byProject') }));
    let any = false;
    groups.forEach((g) => {
      const ts = list.filter((x) => x.projectId === g.id); if (!ts.length) return; any = true;
      const n = ts.length, d = ts.filter((x) => x.status === 'done').length, ip = ts.filter((x) => x.status === 'doing').length;
      secP.append(h('div', { class: 'bar-row' },
        h('div', {}, h('span', { class: 'swatch', style: { background: g.color, marginRight: '6px', verticalAlign: 'middle' } }), g.name),
        h('div', { class: 'bar', title: `${t('done')} ${d} · ${t('doing')} ${ip} · ${t('todo')} ${n - d - ip}` },
          h('span', { style: { width: (d / n * 100) + '%', background: 'var(--done)' } }),
          h('span', { style: { width: (ip / n * 100) + '%', background: 'var(--doing)' } })),
        h('div', { text: Math.round(d / n * 100) + ' %' })));
    });
    if (!any) secP.append(h('p', { class: 'hint', text: t('nothing') }));
    m.append(secP);

    const secPr = h('div', { class: 'section' }, h('h2', { text: t('byPriority') }));
    PRIORITIES.slice().reverse().forEach((p) => {
      const n = list.filter((x) => x.priority === p).length;
      secPr.append(h('div', { class: 'bar-row' }, h('div', {}, h('span', { class: 'pill p-' + p, text: t(p) })),
        h('div', { class: 'bar' }, h('span', { style: { width: (list.length ? n / list.length * 100 : 0) + '%', background: 'var(--accent)' } })),
        h('div', { text: n })));
    });
    m.append(secPr);

    if (S.categories.length) {
      const secC = h('div', { class: 'section', id: 'dash-categories' }, h('h2', { text: t('byCategory') }));
      [...S.categories, { id: '', name: t('noCategory'), color: '#5d6678' }].forEach((c) => {
        const n = list.filter((x) => x.categoryId === c.id).length; if (!n) return;
        secC.append(h('div', { class: 'bar-row' }, h('div', {}, h('span', { class: 'swatch', style: { background: c.color, marginRight: '6px', verticalAlign: 'middle' } }), c.name),
          h('div', { class: 'bar' }, h('span', { style: { width: (n / list.length * 100) + '%', background: c.color } })), h('div', { text: n })));
      });
      m.append(secC);
    }
    const open = list.filter((x) => x.status !== 'done');
    const secH = h('div', { class: 'section', id: 'dash-health' }, h('h2', { text: t('byHealth') }));
    [...HEALTHS, ''].forEach((k) => {
      const n = open.filter((x) => x.health === k).length;
      secH.append(h('div', { class: 'bar-row' }, h('div', { text: k ? healthText(k) : t('hNone') }),
        h('div', { class: 'bar' }, h('span', { style: { width: (open.length ? n / open.length * 100 : 0) + '%', background: k === 'blocked' ? 'var(--danger)' : k === 'risk' ? 'var(--warn)' : k ? 'var(--ok)' : 'var(--todo)' } })),
        h('div', { class: 'num-' + (k || 'none'), text: n })));
    });
    m.append(secH);

    const today = todayStr(), lim = addDays(today, 14);
    // Échéances des tâches et de leurs sous-tâches actives
    const up = [];
    list.forEach((x) => {
      if (x.status !== 'done' && x.due && x.due <= lim) up.push({ due: x.due, title: x.title, sub: false, prio: x.priority, task: x });
      sortedSubs(x, false).forEach((st) => { if (!stDone(st) && st.due && st.due <= lim) up.push({ due: st.due, title: (st.type === 'milestone' ? '◆ ' : '↳ ') + st.title, sub: true, prio: st.priority, task: x }); });
    });
    up.sort((a, b) => a.due.localeCompare(b.due));
    m.append(h('div', { class: 'section' }, h('h2', { text: t('upcoming') }),
      up.length ? h('div', { class: 'list' }, up.map((e) => h('div', { class: 'item' + (e.sub ? ' sub' : '') },
        h('span', { class: e.due < today ? 'overdue' : '', text: fmtDate(e.due) }),
        h('div', { class: 'grow' }, h('strong', { text: e.title }), ' — ', e.sub ? e.task.title : projName(e.task.projectId)),
        h('span', { class: 'pill p-' + e.prio, text: t(e.prio) }),
        h('button', { type: 'button', class: 'small', text: t('open'), onclick: () => taskDialog(e.task) }))))
        : h('p', { class: 'hint', text: t('nothing') })));
  }

  function viewKanban(m) {
    const list = filtered();
    const board = h('div', { class: 'kanban' });
    STATUSES.forEach((st, si) => {
      const items = list.filter((x) => x.status === st);
      const col = h('section', { class: 'col', dataset: { status: st }, 'aria-label': t(st) },
        h('h3', {}, h('span', { text: t(st) + ' (' + items.length + ')' })));
      col.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; col.classList.add('over'); });
      col.addEventListener('dragleave', () => col.classList.remove('over'));
      col.addEventListener('drop', (e) => {
        e.preventDefault(); col.classList.remove('over');
        const id = e.dataTransfer.getData('text/plain');
        const task = S.tasks.find((x) => x.id === id);
        if (task && task.status !== st) { task.status = st; touch(task); renderBody(); }
      });
      const PRANK = { high: 0, medium: 1, low: 2 };
      items.sort((a, b) => PRANK[a.priority] - PRANK[b.priority] || (a.due || '9').localeCompare(b.due || '9'));
      items.forEach((x) => {
        const p = projById(x.projectId);
        const move = (d) => (e) => { e.stopPropagation(); x.status = STATUSES[si + d]; touch(x); renderBody(); };
        const card = h('article', { class: 'kcard', draggable: 'true', tabindex: '0', dataset: { id: x.id },
          style: { borderLeftColor: p ? p.color : 'var(--todo)' },
          onclick: () => taskDialog(x), onkeydown: (e) => { if (e.key === 'Enter') taskDialog(x); } },
          h('div', { class: 't' }, healthBadge(x), x.title),
          (x.categoryId || x.tagIds.length) ? h('div', { class: 'm k-cats' }, catBadge(x), tagChips(x.tagIds)) : null,
          h('div', { class: 'm' },
            h('span', { class: 'pill p-' + x.priority, text: t(x.priority) }),
            p ? h('span', { text: p.name }) : null,
            x.assigneeId ? h('span', { class: 'k-who', text: '👤 ' + memberName(x.assigneeId) }) : null,
            x.due ? h('span', { class: isOverdue(x) ? 'overdue' : '', text: '📅 ' + fmtDate(x.due) }) : null,
            x.attachments.length ? h('span', { text: '📎 ' + x.attachments.length }) : null,
            totalTime(x) || x.timerStart ? h('span', { class: 'k-time' + (x.timerStart ? ' running' : ''), title: t('totalTime'), text: '⏱ ' + fmtDurShort(totalTime(x)) + (x.timerStart ? ' ●' : '') }) : null,
            x.comments.length ? h('span', { class: 'k-com', title: t('comments'), text: '💬 ' + x.comments.length }) : null),
          kanbanSubs(x),
          h('div', { class: 'acts noprint' },
            si > 0 ? h('button', { type: 'button', class: 'small', title: t('moveLeft'), 'aria-label': t('moveLeft'), text: '◀', onclick: move(-1) }) : null,
            si < 2 ? h('button', { type: 'button', class: 'small', title: t('moveRight'), 'aria-label': t('moveRight'), text: '▶', onclick: move(1) }) : null));
        card.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', x.id); e.dataTransfer.effectAllowed = 'move'; });
        card.addEventListener('dragend', () => board.querySelectorAll('.col.over').forEach((c) => c.classList.remove('over')));
        col.append(card);
      });
      board.append(col);
    });
    m.append(board);
  }

  // Sous-tâches sur une carte Kanban : avancement et 5 premières cases à cocher
  function kanbanSubs(x) {
    const subs = sortedSubs(x, false); if (!subs.length) return null;
    const done = subs.filter(stDone).length, pct = progressOf(x);
    const box = h('div', { class: 'k-subs', onclick: (e) => e.stopPropagation(), onkeydown: (e) => e.stopPropagation() },
      h('div', { class: 'k-prog' }, h('div', { class: 'bar grow', title: t('progress') + ' ' + pct + ' %' }, h('span', { style: { width: pct + '%', background: 'var(--done)' } })),
        h('span', { class: 'hint k-count', text: '☑ ' + done + '/' + subs.length })));
    subs.slice(0, 5).forEach((st) => {
      const blocked = isBlocked(x, st);
      box.append(h('label', { class: 'k-sub' + (stDone(st) ? ' done' : ''), title: blocked ? tf('isBlocked', { x: blockerOf(x, st).title }) : st.title },
        h('input', { type: 'checkbox', checked: stDone(st), disabled: blocked && !stDone(st), 'aria-label': t('markDone') + ' : ' + st.title,
          onchange: (e) => { if (setSubDone(x, st, e.target.checked)) touch(x); renderBody(); } }),
        h('span', { text: (blocked ? '🔒 ' : '') + (st.type === 'milestone' ? '◆ ' : '') + st.title })));
    });
    if (subs.length > 5) box.append(h('div', { class: 'hint', text: tf('more', { n: subs.length - 5 }) }));
    return box;
  }

  function viewTable(m) {
    const list = filtered();
    const cols = [
      ['title', t('title')], ['projectId', t('project')], ['status', t('status')], ['priority', t('priority')],
      ['assigneeId', t('assignee')], ['start', t('start')], ['due', t('due')], ['progress', t('progress')],
      ['health', t('health')], ['categoryId', t('category')], ['tags', t('tags')], ['time', t('totalTime')]
    ];
    const RANK = { status: (x) => STATUSES.indexOf(x.status), priority: (x) => PRIORITIES.indexOf(x.priority), projectId: (x) => projName(x.projectId).toLowerCase(), assigneeId: (x) => (memberName(x.assigneeId) || '\uffff').toLowerCase(), progress: (x) => progressOf(x),
      health: (x) => (x.health ? HEALTHS.indexOf(x.health) : 9), categoryId: (x) => catName(x.categoryId, '\uffff').toLowerCase(),
      tags: (x) => (x.tagIds.length ? x.tagIds.map(tagName).sort().join(' ').toLowerCase() : '\uffff'), time: (x) => totalTime(x) };
    const withSubs = list.filter((x) => sortedSubs(x, false).length);
    m.append(h('div', { class: 'toolbar noprint', style: { padding: '0 0 10px' } },
      h('button', { type: 'button', id: 'tbl-expand', text: '▾ ' + t('expandAll'), disabled: !withSubs.length, onclick: () => { withSubs.forEach((x) => ui.openTable.add(x.id)); renderBody(); } }),
      h('button', { type: 'button', id: 'tbl-collapse', text: '▸ ' + t('collapseAll'), disabled: !withSubs.length, onclick: () => { ui.openTable.clear(); renderBody(); } })));
    const k = ui.sort.key, dir = ui.sort.dir;
    const val = RANK[k] || ((x) => (x[k] || '￿').toString().toLowerCase());
    list.sort((a, b) => { const va = val(a), vb = val(b); return (va < vb ? -1 : va > vb ? 1 : 0) * dir; });

    const thead = h('thead', {}, h('tr', {}, cols.map(([key, label]) => h('th', { scope: 'col', tabindex: '0',
      'aria-sort': key === k ? (dir > 0 ? 'ascending' : 'descending') : null,
      text: label + (key === k ? (dir > 0 ? ' ▲' : ' ▼') : ''),
      onclick: () => { ui.sort = { key, dir: key === k ? -dir : 1 }; renderBody(); },
      onkeydown: (e) => { if (e.key === 'Enter') { ui.sort = { key, dir: key === k ? -dir : 1 }; renderBody(); } } })),
      h('th', { text: '📎' }), h('th', { text: t('actions') })));
    const tbody = h('tbody');
    list.forEach((x) => {
      // live = true : appelé à chaque frappe (« input »), pour enregistrer même si « change »
      // n'est pas émis (Firefox, collage à la souris, saisie automatique…). Les contrôles
      // bloquants (titre vide, alerte de dates) n'ont lieu qu'à la validation (« change »).
      const upd = (field, norm, live) => (e) => {
        const v = norm(e.target.value);
        if (field === 'title' && !v) { if (!live) e.target.value = x.title; return; }
        if (x[field] === v) return;
        x[field] = v;
        if (!live && x.start && x.due && x.due < x.start) { toast(t('dueBeforeStart')); }
        touch(x);
      };
      const bind = (field, norm) => ({ onchange: upd(field, norm, false), oninput: upd(field, norm, true) });
      const subs = sortedSubs(x, false), open = ui.openTable.has(x.id);
      tbody.append(h('tr', { dataset: { id: x.id } },
        h('td', { class: 'c-title' }, h('div', { class: 'tcell' },
          subs.length ? h('button', { type: 'button', class: 'small tog', 'aria-expanded': open ? 'true' : 'false', title: open ? t('hideSubtasks') : t('showSubtasks'),
            'aria-label': (open ? t('hideSubtasks') : t('showSubtasks')) + ' : ' + x.title, text: open ? '▾' : '▸',
            onclick: () => { if (open) ui.openTable.delete(x.id); else ui.openTable.add(x.id); renderBody(); } }) : h('span', { class: 'tog-pad' }),
          h('input', { value: x.title, maxlength: 300, 'aria-label': t('title'), ...bind('title', (v) => str(v, 300).trim()) }),
          subs.length ? h('span', { class: 'pill st-badge', text: subs.filter(stDone).length + '/' + subs.length }) : null)),
        h('td', {}, h('select', { 'aria-label': t('project'), onchange: upd('projectId', (v) => (projById(v) ? v : '')) },
          option('', t('noProject'), x.projectId), S.projects.map((p) => option(p.id, p.name, x.projectId)))),
        h('td', {}, h('select', { 'aria-label': t('status'), onchange: upd('status', (v) => oneOf(v, STATUSES, 'todo')) }, STATUSES.map((s) => option(s, t(s), x.status)))),
        h('td', {}, h('select', { 'aria-label': t('priority'), onchange: upd('priority', (v) => oneOf(v, PRIORITIES, 'medium')) }, PRIORITIES.map((p) => option(p, t(p), x.priority)))),
        h('td', {}, h('select', { 'aria-label': t('assignee'), onchange: upd('assigneeId', (v) => (memberById(v) ? v : '')) },
          option('', '—', x.assigneeId), S.members.map((m) => option(m.id, m.name, x.assigneeId)))),
        h('td', {}, h('input', { type: 'date', value: x.start, 'aria-label': t('start'), onchange: upd('start', validDate, false) })),
        h('td', {}, h('input', { type: 'date', value: x.due, class: isOverdue(x) ? 'overdue' : '', 'aria-label': t('due'), onchange: upd('due', validDate, false) })),
        h('td', { class: 'c-prog' }, h('div', { class: 'bar', title: progressOf(x) + ' %' }, h('span', { style: { width: progressOf(x) + '%', background: 'var(--done)' } })), h('span', { class: 'hint', text: progressOf(x) + ' %' })),
        h('td', {}, h('select', { 'aria-label': t('health'), class: 'sel-health', title: x.health ? t('h' + x.health) : t('hNone'), onchange: upd('health', (v) => oneOf(v, HEALTHS, '')) },
          option('', '—', x.health), HEALTHS.map((k) => h('option', { value: k, selected: x.health === k, title: t('h' + k), text: HEALTH_EMOJI[k] })))),
        h('td', {}, h('select', { 'aria-label': t('category'), onchange: upd('categoryId', (v) => (catById(v) ? v : '')) },
          option('', '—', x.categoryId), S.categories.map((c) => option(c.id, c.name, x.categoryId)))),
        h('td', { class: 'c-tags' }, tagChips(x.tagIds)),
        h('td', { class: 'c-time' + (x.timerStart ? ' running' : ''), text: totalTime(x) || x.timerStart ? fmtDurShort(totalTime(x)) + (x.timerStart ? ' ●' : '') : '' }),
        h('td', { text: x.attachments.length || '' }),
        h('td', { style: { whiteSpace: 'nowrap' } },
          h('button', { type: 'button', class: 'small', title: t('edit'), 'aria-label': t('edit'), text: '✎', onclick: () => taskDialog(x) }), ' ',
          h('button', { type: 'button', class: 'small danger', title: t('del'), 'aria-label': t('del'), text: '🗑', onclick: async () => {
            if (await confirmDlg(t('confirmDeleteTask'))) { S.tasks = S.tasks.filter((y) => y !== x); persist(); renderBody(); }
          } }))));
      if (open) subs.forEach((st) => {
        const blocked = isBlocked(x, st), b = blockerOf(x, st);
        tbody.append(h('tr', { class: 'sub-row' + (stDone(st) ? ' done' : ''), dataset: { parent: x.id, sub: st.id } },
          h('td', { class: 'c-title' }, h('div', { class: 'tcell sub' }, h('span', { class: 'hint', text: '└' }),
            h('input', { type: 'checkbox', checked: stDone(st), disabled: blocked && !stDone(st), 'aria-label': t('markDone') + ' : ' + st.title,
              onchange: (e) => { if (setSubDone(x, st, e.target.checked)) touch(x); renderBody(); } }),
            h('span', { class: 'st-title', text: (st.type === 'milestone' ? '◆ ' : '') + st.title }),
            b ? h('span', { class: 'chip' + (stDone(b) ? '' : ' blocked'), title: t('blockedBy') + ' : ' + b.title, text: stDone(b) ? '🔗' : '🔒' }) : null)),
          h('td', { class: 'hint', text: t('subtask') }),
          h('td', { text: t(st.status) }),
          h('td', {}, h('span', { class: 'pill p-' + st.priority, text: t(st.priority) })),
          h('td', { text: st.assigneeIds.map(memberName).join(', ') }),
          h('td', { text: fmtDate(st.start) }),
          h('td', { class: !stDone(st) && st.due && st.due < todayStr() ? 'overdue' : '', text: fmtDate(st.due) }),
          h('td', { class: 'hint', text: st.hours !== null ? '⏱ ' + st.hours + ' h' : '' }),
          h('td', {}), h('td', {}), h('td', {}), h('td', {}),
          h('td', {}),
          h('td', {}, h('button', { type: 'button', class: 'small', title: t('edit'), 'aria-label': t('edit') + ' : ' + st.title, text: '✎', onclick: () => taskDialog(x) }))));
      });
    });
    m.append(h('div', { class: 'table-wrap' }, h('table', { class: 'grid' }, thead, tbody)));
    if (!list.length) m.append(h('p', { class: 'hint', text: t('nothing') }));
  }

  // Sous-tâches affichables dans le Gantt : actives et datées (comme le widget)
  const ganttSubs = (x) => sortedSubs(x, false).filter((st) => st.due);

  function viewGantt(m) {
    const st = S.settings, year = st.ganttYear;
    const y0 = Date.UTC(year, 0, 1), y1 = Date.UTC(year + 1, 0, 1), nDays = Math.round((y1 - y0) / DAY);
    const LABEL_W = 260;
    const avail = Math.max(600, (mainEl.clientWidth || 1000) - LABEL_W - 4);
    const ppd = { day: 30, week: 9, month: 3.2, year: Math.max(1.2, avail / nDays) }[st.ganttZoom];
    const width = Math.ceil(nDays * ppd);
    const setYear = (d) => { st.ganttYear = intIn(year + d, 1900, 2200, year); savePrefs(); renderBody(); };

    m.append(h('div', { class: 'toolbar noprint', style: { padding: '0 0 10px' } },
      h('button', { type: 'button', 'aria-label': '-1', text: '◀', onclick: () => setYear(-1) }),
      h('strong', { id: 'gantt-year', text: String(year) }),
      h('button', { type: 'button', 'aria-label': '+1', text: '▶', onclick: () => setYear(1) }),
      h('label', { style: { flexDirection: 'row', alignItems: 'center' } }, t('zoom') + ' ',
        h('select', { id: 'gantt-zoom', onchange: (e) => { st.ganttZoom = oneOf(e.target.value, ['day', 'week', 'month', 'year'], 'week'); savePrefs(); renderBody(); } },
          option('day', t('zDay'), st.ganttZoom), option('week', t('zWeek'), st.ganttZoom),
          option('month', t('zMonth'), st.ganttZoom), option('year', t('zYear'), st.ganttZoom))),
      h('button', { type: 'button', text: t('today'), onclick: () => { st.ganttYear = new Date().getFullYear(); savePrefs(); renderBody(); scrollToday(); } }),
      h('button', { type: 'button', text: t('print'), onclick: () => window.print() }),
      h('button', { type: 'button', id: 'gantt-expand', text: '▾ ' + t('expandAll'), onclick: () => { filtered().forEach((x) => { if (ganttSubs(x).length) ui.openGantt.add(x.id); }); renderBody(); } }),
      h('button', { type: 'button', id: 'gantt-collapse', text: '▸ ' + t('collapseAll'), onclick: () => { ui.openGantt.clear(); renderBody(); } })));

    // Échelle
    const months = lang === 'fr' ? ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const scale = h('div', { class: 'g-scale', style: { width: width + 'px' } });
    const gridLines = [];
    for (let mo = 0; mo < 12; mo++) {
      const a = (Date.UTC(year, mo, 1) - y0) / DAY, b = (Date.UTC(year, mo + 1, 1) - y0) / DAY;
      scale.append(h('div', { class: 'u', style: { left: a * ppd + 'px', width: (b - a) * ppd + 'px' }, text: months[mo] + (st.ganttZoom === 'year' ? '' : ' ' + year) }));
      gridLines.push(a * ppd);
    }
    if (st.ganttZoom === 'day') {
      for (let d = 0; d < nDays; d++) {
        const dt = new Date(y0 + d * DAY);
        scale.append(h('div', { class: 'l', style: { left: d * ppd + 'px', width: ppd + 'px', background: [0, 6].includes(dt.getUTCDay()) ? '#e6e9ef' : '' }, text: dt.getUTCDate() }));
      }
    } else if (st.ganttZoom === 'week') {
      let d = 0; while (new Date(y0 + d * DAY).getUTCDay() !== 1) d++;
      for (; d < nDays; d += 7) scale.append(h('div', { class: 'l', style: { left: d * ppd + 'px', width: 7 * ppd + 'px' }, text: t('week') + isoWeek(y0 + d * DAY) }));
    } else {
      for (let q = 0; q < 4; q++) {
        const a = (Date.UTC(year, q * 3, 1) - y0) / DAY, b = (Date.UTC(year, q * 3 + 3, 1) - y0) / DAY;
        scale.append(h('div', { class: 'l', style: { left: a * ppd + 'px', width: (b - a) * ppd + 'px' }, text: 'T' + (q + 1) }));
      }
    }
    const gantt = h('div', { class: 'gantt', style: { width: (LABEL_W + width) + 'px' } },
      h('div', { class: 'g-head' }, h('div', { class: 'g-labelcol', text: t('task') }), scale));

    // Lignes
    const list = filtered();
    let hidden = 0;
    const groups = [...S.projects, { id: '', name: t('noProject'), color: '#5d6678' }];
    const tracks = [];
    groups.forEach((g) => {
      const rows = list.filter((x) => x.projectId === g.id).filter((x) => {
        const a = x.start || x.due, b = x.due || x.start;
        if (!a) { hidden++; return false; }
        if (toUTC(b) < y0 || toUTC(a) >= y1) { hidden++; return false; }
        return true;
      }).sort((a, b) => (a.start || a.due).localeCompare(b.start || b.due));
      if (!rows.length) return;
      const gTrack = h('div', { class: 'g-track', style: { width: width + 'px' } });
      tracks.push(gTrack);
      gantt.append(h('div', { class: 'g-row grp' },
        h('div', { class: 'g-labelcol' }, h('span', { class: 'swatch', style: { background: g.color, marginRight: '6px', verticalAlign: 'middle' } }), g.name), gTrack));
      rows.forEach((x) => {
        const a = Math.max(0, (toUTC(x.start || x.due) - y0) / DAY), b = Math.min(nDays, (toUTC(x.due || x.start) - y0) / DAY + 1);
        const track = h('div', { class: 'g-track', style: { width: width + 'px' } });
        tracks.push(track);
        const pct = progressOf(x), subs = ganttSubs(x), open = ui.openGantt.has(x.id);
        track.append(h('div', { class: 'g-bar ' + x.status, role: 'button', tabindex: '0', dataset: { id: x.id },
          title: x.title + ' — ' + fmtDate(x.start) + ' → ' + fmtDate(x.due) + ' — ' + t(x.status) + ' — ' + t('progress') + ' ' + pct + ' %',
          style: { left: a * ppd + 'px', width: Math.max(4, (b - a) * ppd) + 'px' },
          onclick: () => taskDialog(x), onkeydown: (e) => { if (e.key === 'Enter') taskDialog(x); } },
          h('span', { class: 'g-pg', style: { width: pct + '%' } }), h('span', { class: 'g-txt', text: x.title })));
        gantt.append(h('div', { class: 'g-row' }, h('div', { class: 'g-labelcol', title: x.title },
          subs.length ? h('button', { type: 'button', class: 'g-tog', 'aria-expanded': open ? 'true' : 'false', 'aria-label': (open ? t('hideSubtasks') : t('showSubtasks')) + ' : ' + x.title,
            text: open ? '▾' : '▸', onclick: () => { if (open) ui.openGantt.delete(x.id); else ui.openGantt.add(x.id); renderBody(); } }) : h('span', { class: 'g-tog-pad' }),
          healthBadge(x), x.title), track));
        if (open) subs.forEach((sub) => {
          const ms = sub.type === 'milestone';
          const sa = (toUTC(ms ? sub.due : (sub.start || sub.due)) - y0) / DAY, sb = (toUTC(sub.due) - y0) / DAY + 1;
          const strack = h('div', { class: 'g-track', style: { width: width + 'px' } });
          tracks.push(strack);
          const bl = blockerOf(x, sub);
          const tip = sub.title + ' — ' + (ms ? '' : fmtDate(sub.start || sub.due) + ' → ') + fmtDate(sub.due) + ' — ' + t(sub.status) + (bl ? ' — ' + t('blockedBy') + ' : ' + bl.title : '');
          if (sb > 0 && sa < nDays) {
            const cls = stDone(sub) ? 'done' : x.status;
            strack.append(ms
              ? h('div', { class: 'g-ms ' + cls, role: 'button', tabindex: '0', title: tip, dataset: { sub: sub.id }, style: { left: ((sa + 0.5) * ppd - 7) + 'px' },
                onclick: () => taskDialog(x), onkeydown: (e) => { if (e.key === 'Enter') taskDialog(x); } })
              : h('div', { class: 'g-bar sub ' + cls, role: 'button', tabindex: '0', title: tip, dataset: { sub: sub.id },
                style: { left: Math.max(0, sa) * ppd + 'px', width: Math.max(4, (Math.min(nDays, sb) - Math.max(0, sa)) * ppd) + 'px' },
                onclick: () => taskDialog(x), onkeydown: (e) => { if (e.key === 'Enter') taskDialog(x); } }, h('span', { class: 'g-txt', text: sub.title })));
          }
          gantt.append(h('div', { class: 'g-row sub' + (stDone(sub) ? ' done' : '') },
            h('div', { class: 'g-labelcol', title: tip },
              h('span', { class: 'g-tog-pad' }), h('span', { class: 'hint', text: ms ? '◆ ' : '↳ ' }), sub.title,
              bl ? h('span', { class: 'chip' + (stDone(bl) ? '' : ' blocked'), text: ' 🔗 ' + bl.title.slice(0, 14) }) : null), strack));
        });
      });
    });
    tracks.forEach((tr) => gridLines.forEach((x) => tr.prepend(h('div', { class: 'g-grid', style: { left: x + 'px' } }))));
    const td = toUTC(todayStr());
    let todayX = null;
    if (td >= y0 && td < y1) {
      todayX = (td - y0) / DAY * ppd + ppd / 2;
      tracks.forEach((tr) => tr.append(h('div', { class: 'g-today', style: { left: todayX + 'px' } })));
    }
    const wrap = h('div', { class: 'gantt-wrap', id: 'gantt-wrap' }, gantt);
    m.append(wrap);
    if (hidden) m.append(h('p', { class: 'hint', text: hidden + ' ' + t('hiddenUndated') }));
    function scrollToday() {
      const w = document.getElementById('gantt-wrap'); const tx = toUTC(todayStr());
      if (w && tx >= Date.UTC(S.settings.ganttYear, 0, 1) && tx < Date.UTC(S.settings.ganttYear + 1, 0, 1)) {
        w.scrollLeft = Math.max(0, (tx - Date.UTC(S.settings.ganttYear, 0, 1)) / DAY * ppd - 200);
      }
    }
    if (todayX !== null && (st.ganttZoom === 'day' || st.ganttZoom === 'week')) requestAnimationFrame(scrollToday);
  }

  function viewProjects(m) {
    m.append(h('div', { class: 'toolbar', style: { padding: '0 0 12px' } },
      h('button', { type: 'button', class: 'primary', id: 'btn-new-project', text: '+ ' + t('newProject'), onclick: () => projectDialog(null) })));
    const l = h('div', { class: 'list' });
    S.projects.forEach((p) => {
      const n = S.tasks.filter((x) => x.projectId === p.id).length;
      l.append(h('div', { class: 'item' }, h('span', { class: 'swatch', style: { background: p.color } }),
        h('div', { class: 'grow' }, h('strong', { text: p.name }), p.description ? h('div', { class: 'hint', text: p.description }) : null),
        h('span', { class: 'hint', text: n + ' ' + t('tasksCount') }),
        h('button', { type: 'button', class: 'small', text: t('edit'), onclick: () => projectDialog(p) }),
        h('button', { type: 'button', class: 'small danger', text: t('del'), onclick: async () => {
          if (await confirmDlg(t('confirmDeleteProject'))) {
            S.projects = S.projects.filter((y) => y !== p);
            S.tasks.forEach((x) => { if (x.projectId === p.id) x.projectId = ''; });
            if (ui.project === p.id) ui.project = '';
            persist(); renderBody();
          }
        } })));
    });
    if (!S.projects.length) l.append(h('p', { class: 'hint', text: t('nothing') }));
    m.append(l);
  }

  function viewTemplates(m) {
    m.append(h('div', { class: 'toolbar', style: { padding: '0 0 12px' } },
      h('button', { type: 'button', class: 'primary', id: 'btn-new-template', text: '+ ' + t('newTemplate'), onclick: () => templateDialog(null) })));
    const l = h('div', { class: 'list' });
    S.templates.forEach((tp) => {
      l.append(h('div', { class: 'item' },
        h('div', { class: 'grow' }, h('strong', { text: tp.name }), tp.title ? ' — ' + tp.title : '',
          h('div', { class: 'hint', text: t('durationDays') + ' : ' + tp.durationDays + (tp.subtasks.length ? ' · ☑ ' + tp.subtasks.length + ' ' + t('subtasks').toLowerCase() : '') })),
        h('span', { class: 'pill p-' + tp.priority, text: t(tp.priority) }),
        h('button', { type: 'button', class: 'small', text: t('edit'), onclick: () => templateDialog(tp) }),
        h('button', { type: 'button', class: 'small danger', text: t('del'), onclick: async () => {
          if (await confirmDlg(t('confirmDeleteTemplate'))) { S.templates = S.templates.filter((y) => y !== tp); persist(); renderBody(); }
        } })));
    });
    if (!S.templates.length) l.append(h('p', { class: 'hint', text: t('nothing') }));
    m.append(l);
  }

  /* ===================== 10b. Personnalisation : catégories, tags, champs ===================== */
  function viewCustomize(m) {
    // Catégories et tags : même présentation (nom + couleur)
    const refSection = (kind) => {
      const list = kind === 'cat' ? S.categories : S.tags;
      const sec = h('div', { class: 'section', id: 'sec-' + kind },
        h('div', { class: 'sec-head' }, h('h2', { text: kind === 'cat' ? t('categories') : t('tags') }),
          h('button', { type: 'button', class: 'primary small', id: kind === 'cat' ? 'btn-new-category' : 'btn-new-tag',
            text: '+ ' + (kind === 'cat' ? t('newCategory') : t('newTag')), onclick: () => refDialog(kind, null) })));
      const l = h('div', { class: 'list' });
      list.forEach((c) => {
        const n = S.tasks.filter((x) => (kind === 'cat' ? x.categoryId === c.id : x.tagIds.includes(c.id))).length;
        l.append(h('div', { class: 'item', dataset: { id: c.id } }, h('span', { class: 'swatch', style: { background: c.color } }),
          h('strong', { class: 'grow', text: c.name }), h('span', { class: 'hint', text: n + ' ' + t('tasksCount') }),
          h('button', { type: 'button', class: 'small', text: t('edit'), onclick: () => refDialog(kind, c) }),
          h('button', { type: 'button', class: 'small danger', text: t('del'), onclick: async () => {
            if (!(await confirmDlg(kind === 'cat' ? t('confirmDeleteCategory') : t('confirmDeleteTag')))) return;
            if (kind === 'cat') { S.categories = S.categories.filter((y) => y !== c); S.tasks.forEach((x) => { if (x.categoryId === c.id) x.categoryId = ''; }); if (ui.category === c.id) ui.category = ''; }
            else { S.tags = S.tags.filter((y) => y !== c); S.tasks.forEach((x) => { x.tagIds = x.tagIds.filter((id) => id !== c.id); }); if (ui.tag === c.id) ui.tag = ''; }
            persist(); renderBody();
          } })));
      });
      if (!list.length) l.append(h('p', { class: 'hint', text: t('noItems') }));
      sec.append(l);
      return sec;
    };
    // Membres : personnes à qui l'on peut confier une tâche ou une sous-tâche
    const secM = h('div', { class: 'section', id: 'sec-members' },
      h('div', { class: 'sec-head' }, h('h2', { text: t('members') }),
        h('div', {},
          me && me.email && !S.members.some((x) => x.email === me.email) ? h('button', { type: 'button', class: 'small', id: 'btn-add-me', text: '+ ' + t('addMe'),
            onclick: () => { S.members.push({ id: uid(), name: me.name || me.email, email: me.email }); persist(); renderBody(); } }) : null, ' ',
          h('button', { type: 'button', class: 'primary small', id: 'btn-new-member', text: '+ ' + t('newMember'), onclick: () => memberDialog(null) }))));
    const lm = h('div', { class: 'list' });
    S.members.forEach((mb) => {
      const n = S.tasks.filter((x) => x.assigneeId === mb.id || x.subtasks.some((st) => st.assigneeIds.includes(mb.id))).length;
      lm.append(h('div', { class: 'item', dataset: { id: mb.id } }, h('span', { text: '👤' }),
        h('div', { class: 'grow' }, h('strong', { text: mb.name }), mb.email ? h('div', { class: 'hint', text: mb.email }) : null),
        h('span', { class: 'hint', text: n + ' ' + t('tasksCount') }),
        h('button', { type: 'button', class: 'small', text: t('edit'), onclick: () => memberDialog(mb) }),
        h('button', { type: 'button', class: 'small danger', text: t('del'), onclick: async () => {
          if (!(await confirmDlg(t('confirmDeleteMember')))) return;
          S.members = S.members.filter((y) => y !== mb);
          S.tasks.forEach((x) => { if (x.assigneeId === mb.id) x.assigneeId = ''; x.subtasks.forEach((st) => { st.assigneeIds = st.assigneeIds.filter((id) => id !== mb.id); }); });
          if (ui.assignee === mb.id) ui.assignee = '';
          persist(); renderBody();
        } })));
    });
    if (!S.members.length) lm.append(h('p', { class: 'hint', text: t('noMembers') }));
    secM.append(lm);
    m.append(secM, refSection('cat'), refSection('tag'));

    const sec = h('div', { class: 'section', id: 'sec-fields' },
      h('div', { class: 'sec-head' }, h('h2', { text: t('customFields') }),
        h('button', { type: 'button', class: 'primary small', id: 'btn-new-field', text: '+ ' + t('newField'), onclick: () => fieldDialog(null) })));
    const l = h('div', { class: 'list' });
    S.customFields.forEach((f, i) => {
      const move = (d) => () => { const a = S.customFields; [a[i], a[i + d]] = [a[i + d], a[i]]; persist(); renderBody(); };
      l.append(h('div', { class: 'item', dataset: { id: f.id } },
        h('div', { class: 'grow' }, h('strong', { text: f.name }), ' ', h('span', { class: 'chip', text: t('cf' + f.type) }),
          f.options.length ? h('div', { class: 'hint', text: f.options.join(' · ') }) : null),
        h('button', { type: 'button', class: 'small', title: t('moveUp'), 'aria-label': t('moveUp') + ' : ' + f.name, text: '▲', disabled: i === 0, onclick: move(-1) }),
        h('button', { type: 'button', class: 'small', title: t('moveDown'), 'aria-label': t('moveDown') + ' : ' + f.name, text: '▼', disabled: i === S.customFields.length - 1, onclick: move(1) }),
        h('button', { type: 'button', class: 'small', text: t('edit'), onclick: () => fieldDialog(f) }),
        h('button', { type: 'button', class: 'small danger', text: t('del'), onclick: async () => {
          if (!(await confirmDlg(t('confirmDeleteField')))) return;
          S.customFields = S.customFields.filter((y) => y !== f);
          S.tasks.forEach((x) => { delete x.custom[f.id]; });
          persist(); renderBody();
        } })));
    });
    if (!S.customFields.length) l.append(h('p', { class: 'hint', text: t('noItems') }));
    sec.append(l);
    m.append(sec);
  }

  const sameName = (a, b) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
  function memberDialog(mb) {
    if (syncing) { syncing.then(() => memberDialog(mb)); return; }
    const name = h('input', { name: 'mb-name', value: mb ? mb.name : '', maxlength: 120 });
    const email = h('input', { name: 'mb-email', type: 'email', value: mb ? mb.email : '', maxlength: 200 });
    modal(mb ? t('edit') : t('newMember'), [h('div', { class: 'row2' }, h('label', {}, t('name') + ' *', name), h('label', {}, t('email'), email)),
      h('p', { class: 'hint', text: t('memberEmailHint') })], () => {
      const v = { name: str(name.value, 120).trim(), email: str(email.value, 200).trim().toLowerCase() };
      if (!v.name) return t('titleRequired');
      if (v.email && !EMAIL_RE.test(v.email)) return t('badEmail');
      if (v.email && S.members.some((x) => x !== mb && x.email === v.email)) return t('duplicateName');
      if (mb) Object.assign(mb, v); else S.members.push({ id: uid(), ...v });
      persist(); renderBody();
    });
  }
  // Crée ou modifie une catégorie (kind = 'cat') ou un tag (kind = 'tag')
  function refDialog(kind, item, onCreated) {
    if (syncing) { syncing.then(() => refDialog(kind, item, onCreated)); return; }
    const list = () => (kind === 'cat' ? S.categories : S.tags);
    const name = h('input', { name: 'ref-name', value: item ? item.name : '', maxlength: kind === 'cat' ? 80 : 60 });
    const col = h('input', { name: 'ref-color', type: 'color', value: item ? item.color : PALETTE[(list().length + (kind === 'cat' ? 0 : 3)) % PALETTE.length] });
    modal(item ? t('edit') : (kind === 'cat' ? t('newCategory') : t('newTag')),
      [h('div', { class: 'row2' }, h('label', {}, t('name') + ' *', name), h('label', {}, t('color'), col))], () => {
        const v = { name: str(name.value, kind === 'cat' ? 80 : 60).trim(), color: COLOR_RE.test(col.value) ? col.value.toLowerCase() : PALETTE[0] };
        if (!v.name) return t('titleRequired');
        if (list().some((c) => c !== item && sameName(c.name, v.name))) return t('duplicateName');
        if (item) Object.assign(item, v);
        else { const n = { id: uid(), ...v }; list().push(n); if (onCreated) onCreated(n); }
        persist(); if (!onCreated) renderBody();
      });
  }

  function fieldDialog(f) {
    if (syncing) { syncing.then(() => fieldDialog(f)); return; }
    const name = h('input', { name: 'cf-name', value: f ? f.name : '', maxlength: 80 });
    const type = h('select', { name: 'cf-type' }, CF_TYPES.map((k) => option(k, t('cf' + k), f ? f.type : 'text')));
    const opts = h('input', { name: 'cf-options', value: f ? f.options.join(', ') : '', maxlength: 6000 });
    const optLabel = h('label', {}, t('fieldOptions'), opts);
    const sync = () => optLabel.classList.toggle('hidden', type.value !== 'select');
    type.addEventListener('change', sync); sync();
    modal(f ? t('edit') : t('newField'), [h('div', { class: 'row2' }, h('label', {}, t('name') + ' *', name), h('label', {}, t('fieldType'), type)), optLabel], () => {
      const v = normField({ id: f ? f.id : uid(), name: name.value, type: type.value, options: opts.value }, (x) => x);
      if (!str(name.value, 80).trim()) return t('titleRequired');
      if (S.customFields.some((x) => x !== f && sameName(x.name, v.name))) return t('duplicateName');
      if (v.type === 'select' && !v.options.length) return t('fieldOptions') + ' ?';
      if (f) {
        Object.assign(f, v);
        // Valeurs existantes ramenées au nouveau type (celles qui ne conviennent plus sont effacées)
        S.tasks.forEach((x) => { if (own(x.custom, f.id)) { const nv = normCfValue(f, x.custom[f.id]); if (nv === '') delete x.custom[f.id]; else x.custom[f.id] = nv; } });
      } else {
        if (S.customFields.length >= 50) return '50 max.';
        S.customFields.push(v);
      }
      persist(); renderBody();
    });
  }

  function viewSettings(m) {
    const st = S.settings;
    m.append(h('div', { class: 'section' }, h('h2', { text: t('settings') }),
      h('div', { class: 'row2' },
        h('label', {}, t('language'), h('select', { id: 'set-lang', onchange: (e) => { st.lang = oneOf(e.target.value, ['auto', 'fr', 'en'], 'auto'); savePrefs(); startApp(); } },
          option('auto', t('auto'), st.lang), option('fr', 'Français', st.lang), option('en', 'English', st.lang)))),
      h('p', { class: 'hint', text: t('prefsLocal') })));
    m.append(h('div', { class: 'section', id: 'sec-identity' }, h('h2', { text: t('identity') }),
      me ? h('p', {}, t('connectedAs') + ' ', h('strong', { id: 'me-email', text: me.name ? me.name + ' <' + me.email + '>' : me.email }),
        ' — ', h('span', { id: 'me-access', text: t('access_' + (['owners', 'editors', 'viewers'].includes(me.access) ? me.access : 'unknown')) }))
        : h('p', { id: 'me-email', text: t('identityUnknown') }),
      readOnly ? h('p', { class: 'overdue', id: 'readonly-note', text: t('readOnlyMsg') }) : null,
      me && !myMemberId() ? h('p', { class: 'hint', text: t('notMember') }) : null));
    m.append(h('div', { class: 'section' }, h('h2', { text: t('exports') }),
      h('div', { class: 'toolbar', style: { padding: 0 } },
        h('button', { type: 'button', id: 'btn-csv', text: t('exportCsv'), onclick: exportCsv }),
        h('button', { type: 'button', id: 'btn-reload', text: '⟳ ' + t('reloadNow'), onclick: () => reload(true) })),
      h('p', { class: 'hint', text: t('gristBackup') })));
    m.append(h('div', { class: 'section' }, h('h2', { text: t('about') }), h('p', { text: t('aboutText') })));
  }

  /* ===================== 11. Boîtes de dialogue ===================== */
  function modal(titleText, body, onSubmit, extraLeft) {
    const err = h('div', { class: 'err', role: 'alert' });
    const form = h('form', { novalidate: true }, h('h2', { text: titleText }), body, err,
      h('div', { class: 'dlg-acts' }, extraLeft || null,
        h('button', { type: 'button', text: t('cancel'), onclick: () => dlg.close() }),
        h('button', { type: 'submit', class: 'primary', text: t('save') })));
    const dlg = h('dialog', {}, form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); err.textContent = '';
      try { const msg = await onSubmit(form); if (msg) { err.textContent = msg; return; } dlg.close(); } catch (ex) { err.textContent = String(ex && ex.message || ex); }
    });
    dlg.addEventListener('close', () => { dlg.remove(); setTimeout(flush, 0); });
    document.body.appendChild(dlg); dlg.showModal();
    const first = form.querySelector('input,select,textarea'); if (first) first.focus();
    return dlg;
  }
  function confirmDlg(message) {
    return new Promise((resolve) => {
      let ok = false;
      const dlg = h('dialog', { class: 'confirm' }, h('form', {},
        h('p', { text: message }),
        h('div', { class: 'dlg-acts' },
          h('button', { type: 'button', text: t('cancel'), onclick: () => dlg.close() }),
          h('button', { type: 'button', class: 'primary', id: 'confirm-ok', text: 'OK', onclick: () => { ok = true; dlg.close(); } }))));
      dlg.addEventListener('close', () => { dlg.remove(); resolve(ok); });
      document.body.appendChild(dlg); dlg.showModal();
    });
  }

  /* ===================== 11b. Sous-tâches ===================== */
  // Coche / décoche une sous-tâche ; refuse si elle est bloquée par une sous-tâche non terminée
  function setSubDone(task, st, done) {
    if (done && isBlocked(task, st)) { toast(tf('isBlocked', { x: blockerOf(task, st).title })); return false; }
    st.status = done ? 'done' : 'todo';
    return true;
  }
  const recLabel = (r) => t('r' + r);
  function subBadges(task, st) {
    const today = todayStr();
    const b = blockerOf(task, st);
    return [
      st.type === 'milestone' ? h('span', { class: 'pill ms', text: '◆ ' + t('milestone') }) : null,
      st.status === 'doing' ? h('span', { class: 'pill s-doing', text: t('doing') }) : null,
      st.priority !== 'medium' ? h('span', { class: 'pill p-' + st.priority, text: t(st.priority) }) : null,
      st.assigneeIds.map((id) => h('span', { class: 'chip', text: '👤 ' + memberName(id) })),
      st.due ? h('span', { class: 'chip' + (!stDone(st) && st.due < today ? ' overdue' : ''), text: '📅 ' + (st.start && st.type !== 'milestone' ? fmtDate(st.start) + ' → ' : '') + fmtDate(st.due) }) : null,
      st.hours !== null ? h('span', { class: 'chip', text: '⏱ ' + st.hours + ' h' }) : null,
      st.recurrence !== 'none' ? h('span', { class: 'chip', title: t('recurrence'), text: '🔄 ' + recLabel(st.recurrence) }) : null,
      b ? h('span', { class: 'chip' + (stDone(b) ? '' : ' blocked'), title: t('blockedBy') + ' : ' + b.title, text: (stDone(b) ? '🔗 ' : '🔒 ') + b.title.slice(0, 30) }) : null
    ];
  }

  // Section « Sous-tâches » de la fiche tâche. Travaille sur le brouillon (draft) :
  // rien n'est enregistré tant que la fiche n'est pas validée.
  function subtaskSection(draft) {
    const wrap = h('section', { class: 'subtasks', 'aria-label': t('subtasks') });
    let archOpen = false;
    const render = () => {
      clear(wrap);
      const subs = sortedSubs(draft, false), arch = sortedSubs(draft, true);
      const done = subs.filter(stDone).length;
      const pct = subs.length ? Math.round(done / subs.length * 100) : 0;
      wrap.append(h('div', { class: 'st-head' },
        h('strong', { text: t('subtasks') }), h('span', { class: 'pill', id: 'st-count', text: done + '/' + subs.length }),
        subs.length ? h('div', { class: 'bar grow' }, h('span', { style: { width: pct + '%', background: 'var(--done)' } })) : null));
      const list = h('div', { class: 'st-list' });
      if (!subs.length) list.append(h('div', { class: 'hint', text: t('noSubtasks') }));
      subs.forEach((st) => {
        const blocked = isBlocked(draft, st);
        const cb = h('input', { type: 'checkbox', checked: stDone(st), disabled: blocked && !stDone(st), 'aria-label': t('markDone') + ' : ' + st.title,
          onchange: (e) => { if (!setSubDone(draft, st, e.target.checked)) e.target.checked = false; render(); } });
        list.append(h('div', { class: 'st-item' + (stDone(st) ? ' done' : '') + (blocked ? ' is-blocked' : ''), dataset: { id: st.id } },
          cb,
          h('div', { class: 'grow' }, h('div', { class: 'st-title', text: (st.type === 'milestone' ? '◆ ' : '') + st.title }),
            st.description ? h('div', { class: 'hint st-desc', text: st.description }) : null,
            h('div', { class: 'st-meta' }, subBadges(draft, st))),
          h('div', { class: 'st-acts' },
            st.recurrence !== 'none' ? h('button', { type: 'button', class: 'small', title: t('genOcc'), 'aria-label': t('genOcc'), text: '📅+', onclick: () => {
              const occ = occurrencesOf(st);
              if (draft.subtasks.length + occ.length > MAX_SUBTASKS) { toast(t('tooManySubtasks')); return; }
              draft.subtasks.push(...occ); toast(tf('occCreated', { n: occ.length })); render();
            } }) : null,
            h('button', { type: 'button', class: 'small', title: t('archive'), 'aria-label': t('archive'), text: '📦', onclick: () => { st.archived = true; render(); } }),
            h('button', { type: 'button', class: 'small', title: t('editSubtask'), 'aria-label': t('editSubtask'), text: '✎', onclick: () => subtaskDialog(draft, st, render) }),
            h('button', { type: 'button', class: 'small danger', title: t('del'), 'aria-label': t('del'), text: '✕', onclick: () => removeSub(st) }))));
      });
      wrap.append(list);

      const input = h('input', { type: 'text', class: 'grow', id: 'st-new', maxlength: 300, placeholder: t('subtaskPlaceholder'), 'aria-label': t('addSubtask') });
      const add = () => {
        const title = str(input.value, 300).trim(); if (!title) return;
        if (draft.subtasks.length >= MAX_SUBTASKS) { toast(t('tooManySubtasks')); return; }
        draft.subtasks.push(normSubtask({ id: uid(), title }, (x) => x, curMemberIds()));
        render(); const ni = wrap.querySelector('#st-new'); if (ni) ni.focus();
      };
      // Entrée ajoute la sous-tâche au lieu d'enregistrer la fiche
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      wrap.append(h('div', { class: 'st-add' }, input,
        h('button', { type: 'button', id: 'st-add-btn', title: t('addSubtask'), 'aria-label': t('addSubtask'), text: '+', onclick: add }),
        h('button', { type: 'button', class: 'small', id: 'st-add-detail', text: t('editSubtask') + '…', title: t('addSubtask'), onclick: () => subtaskDialog(draft, null, render) })));

      // Archive propre à la tâche
      wrap.append(h('div', { class: 'st-archive' },
        h('button', { type: 'button', class: 'small', id: 'st-arch-toggle', 'aria-expanded': archOpen ? 'true' : 'false',
          text: (archOpen ? '▾' : '▸') + ' 📦 ' + t('archiveTitle') + ' (' + arch.length + ')', onclick: () => { archOpen = !archOpen; render(); } }),
        done ? h('button', { type: 'button', class: 'small', id: 'st-arch-done', text: tf('archiveDone', { n: done }),
          onclick: () => { subs.filter(stDone).forEach((x) => { x.archived = true; }); render(); } }) : null));
      if (archOpen) {
        const al = h('div', { class: 'st-list archived', id: 'st-archive-list' });
        if (!arch.length) al.append(h('div', { class: 'hint', text: t('noArchived') }));
        arch.forEach((st) => al.append(h('div', { class: 'st-item archived', dataset: { id: st.id } },
          h('span', { class: 'grow', text: (stDone(st) ? '✔ ' : '') + st.title + (st.due ? ' — ' + fmtDate(st.due) : '') }),
          h('button', { type: 'button', class: 'small', title: t('restore'), 'aria-label': t('restore'), text: '↺', onclick: () => { st.archived = false; render(); } }),
          h('button', { type: 'button', class: 'small danger', title: t('del'), 'aria-label': t('del'), text: '✕', onclick: () => removeSub(st) }))));
        wrap.append(al);
      }
    };
    const removeSub = async (st) => {
      if (!(await confirmDlg(t('confirmDeleteSubtask')))) return;
      draft.subtasks = draft.subtasks.filter((x) => x !== st);
      draft.subtasks.forEach((x) => { if (x.blockedBy === st.id) x.blockedBy = ''; });
      render();
    };
    render();
    return wrap;
  }

  // Création (st = null) ou modification d'une sous-tâche du brouillon
  function subtaskDialog(draft, st, onDone) {
    const cur = st || normSubtask({ id: uid(), title: '' }, (x) => x, curMemberIds());
    const picked = cur.assigneeIds.slice();
    const f = {
      title: h('input', { name: 'st-title', value: st ? cur.title : '', maxlength: 300 }),
      type: h('select', { name: 'st-type' }, option('subtask', t('stTypeSubtask'), cur.type), option('milestone', t('stTypeMilestone'), cur.type)),
      status: h('select', { name: 'st-status' }, STATUSES.map((s) => option(s, t(s), cur.status))),
      priority: h('select', { name: 'st-priority' }, PRIORITIES.map((p) => option(p, t(p), cur.priority))),
      assignees: memberPicker(picked, 'st-assignees'),
      start: h('input', { name: 'st-start', type: 'date', value: cur.start }),
      due: h('input', { name: 'st-due', type: 'date', value: cur.due }),
      hours: h('input', { name: 'st-hours', type: 'number', min: 0, max: 100000, step: 0.5, value: cur.hours === null ? '' : cur.hours }),
      recurrence: h('select', { name: 'st-recurrence' }, RECURRENCES.map((r) => option(r, recLabel(r), cur.recurrence))),
      blockedBy: h('select', { name: 'st-blocked' }, option('', t('notBlocked'), cur.blockedBy),
        // Seules les sous-tâches actives qui ne créeraient pas de boucle sont proposées
        sortedSubs(draft, false).filter((x) => x.id !== cur.id && !createsCycle(draft.subtasks, cur.id, x.id))
          .map((x) => option(x.id, x.title, cur.blockedBy))),
      description: h('textarea', { name: 'st-description', maxlength: 5000 })
    };
    f.description.value = cur.description;
    const syncType = () => { f.start.disabled = f.type.value === 'milestone'; if (f.start.disabled) f.start.value = ''; };
    f.type.addEventListener('change', syncType); syncType();
    const dlg = modal(st ? t('editSubtask') : t('addSubtask'), [
      h('label', {}, t('title') + ' *', f.title),
      h('div', { class: 'row3' }, h('label', {}, t('stType'), f.type), h('label', {}, t('status'), f.status), h('label', {}, t('priority'), f.priority)),
      h('div', { class: 'lbl-like' }, h('span', { text: t('assignees') }), f.assignees),
      h('div', { class: 'row3' }, h('label', {}, t('start'), f.start), h('label', {}, t('due'), f.due), h('label', {}, t('hours'), f.hours)),
      h('div', { class: 'row2' }, h('label', {}, t('recurrence'), f.recurrence), h('label', {}, t('blockedBy'), f.blockedBy)),
      h('label', {}, t('description'), f.description)
    ], () => {
      const v = normSubtask({
        id: cur.id, title: f.title.value, type: f.type.value, status: f.status.value, priority: f.priority.value,
        assigneeIds: picked, start: f.start.value, due: f.due.value, hours: f.hours.value,
        recurrence: f.recurrence.value, blockedBy: f.blockedBy.value, description: f.description.value,
        archived: cur.archived, createdAt: cur.createdAt
      }, (x) => x, curMemberIds());
      if (!str(f.title.value, 300).trim()) return t('titleRequired');
      if (validDate(f.start.value) && validDate(f.due.value) && f.due.value < f.start.value) return t('dueBeforeStart');
      if (f.hours.value !== '' && v.hours === null) return t('hours') + ' ?';
      if (v.blockedBy && (!draft.subtasks.some((x) => x.id === v.blockedBy) || createsCycle(draft.subtasks.map((x) => (x.id === cur.id ? v : x)), cur.id, v.blockedBy))) v.blockedBy = '';
      const b = v.blockedBy ? draft.subtasks.find((x) => x.id === v.blockedBy) : null;
      if (v.status === 'done' && b && !stDone(b)) return tf('isBlocked', { x: b.title });
      if (st) Object.assign(st, v);
      else { if (draft.subtasks.length >= MAX_SUBTASKS) return t('tooManySubtasks'); draft.subtasks.push(v); }
      onDone();
    });
    dlg.id = 'subtask-dialog';
  }

  /* ===================== 11c. Fiche tâche : météo, tags, champs, commentaires, temps ===================== */
  // Météo : trois boutons ; recliquer sur l'état actif l'efface (comme le widget)
  function healthPicker(draft) {
    const box = h('div', { class: 'pills', role: 'group', 'aria-label': t('health'), id: 'health-picker' });
    const render = () => {
      clear(box);
      HEALTHS.forEach((k) => box.append(h('button', { type: 'button', class: 'pill-btn' + (draft.health === k ? ' on' : ''), dataset: { health: k },
        'aria-pressed': draft.health === k ? 'true' : 'false', text: HEALTH_EMOJI[k] + ' ' + t('h' + k),
        onclick: () => { draft.health = draft.health === k ? '' : k; render(); } })));
    };
    render();
    return box;
  }
  // Tags : bascule des tags existants + création à la volée
  function tagPicker(draft) {
    const box = h('div', { class: 'tagpick', id: 'tag-picker' });
    const render = () => {
      clear(box);
      S.tags.forEach((c) => {
        const on = draft.tagIds.includes(c.id);
        box.append(h('button', { type: 'button', class: 'tagchip btn' + (on ? ' on' : ''), dataset: { tag: c.id }, 'aria-pressed': on ? 'true' : 'false',
          style: on ? { background: c.color, borderColor: c.color, color: '#fff' } : { color: c.color, borderColor: c.color },
          text: (on ? '✓ ' : '') + c.name, onclick: () => {
            if (on) draft.tagIds = draft.tagIds.filter((id) => id !== c.id);
            else if (draft.tagIds.length >= MAX_TAGS_PER_TASK) { toast(t('tooManyTags')); return; } else draft.tagIds.push(c.id);
            render();
          } }));
      });
      const inp = h('input', { type: 'text', id: 'tag-new', class: 'tag-new', maxlength: 60, placeholder: t('addTagPh'), 'aria-label': t('newTag') });
      const add = () => {
        const name = str(inp.value, 60).trim(); if (!name) return;
        let c = S.tags.find((x) => sameName(x.name, name));
        if (!c) { if (S.tags.length >= 500) return; c = { id: uid(), name, color: PALETTE[(S.tags.length + 3) % PALETTE.length] }; S.tags.push(c); persist(); }
        if (!draft.tagIds.includes(c.id)) { if (draft.tagIds.length >= MAX_TAGS_PER_TASK) { toast(t('tooManyTags')); return; } draft.tagIds.push(c.id); }
        render(); const n = box.querySelector('#tag-new'); if (n) n.focus();
      };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      box.append(inp);
    };
    render();
    return box;
  }
  // Champs personnalisés : un contrôle par champ, selon son type
  function customInputs(draft) {
    if (!S.customFields.length) return { el: null, read: () => Object.create(null), check: () => '' };
    const ctl = {};
    const grid = h('div', { class: 'cf-grid' });
    S.customFields.forEach((f) => {
      const v = own(draft.custom, f.id) ? draft.custom[f.id] : '';
      const name = 'cf-' + f.id;
      let el;
      if (f.type === 'checkbox') el = h('input', { type: 'checkbox', name, checked: v === 'true' });
      else if (f.type === 'select') {
        el = h('select', { name }, option('', '—', v), f.options.map((o) => option(o, o, v)),
          v && !f.options.includes(v) ? option(v, v + ' ' + t('oldValue'), v) : null);
      } else el = h('input', { name, type: f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text', step: f.type === 'number' ? 'any' : null,
        maxlength: f.type === 'text' ? 1000 : null, value: v });
      ctl[f.id] = el;
      grid.append(f.type === 'checkbox' ? h('label', { class: 'cf-check' }, el, f.name) : h('label', {}, f.name, el));
    });
    return {
      el: h('div', { class: 'section-in' }, h('div', { class: 'hint', text: t('customFields') }), grid),
      read: () => {
        const out = Object.create(null);
        S.customFields.forEach((f) => { const el = ctl[f.id]; const x = normCfValue(f, f.type === 'checkbox' ? el.checked : el.value); if (x !== '' && !(f.type === 'checkbox' && x === 'false')) out[f.id] = x; });
        return out;
      },
      // Un nombre mal saisi n'est pas effacé en silence
      check: () => { const bad = S.customFields.find((f) => f.type === 'number' && ctl[f.id].value !== '' && normCfValue(f, ctl[f.id].value) === ''); return bad ? tf('badNumber', { f: bad.name }) : ''; }
    };
  }
  // Commentaires (enregistrés immédiatement, comme dans le widget)
  // Nom affiché d'une personne : membre portant cet e-mail, sinon nom transmis par Grist
  const personName = (email, fallback) => { const m = email && S.members.find((x) => x.email === email); return m ? m.name : (fallback || email || '?'); };
  const isMine = (email) => !!(me && email && email === me.email);
  // Commentaires : écrits immédiatement dans Grist, qui renseigne lui-même l'auteur et la date
  function commentSection(task, changed) {
    const wrap = h('section', { class: 'comments', id: 'comments', 'aria-label': t('comments') });
    const tid = rowNum(task.id);
    const after = async () => { await refreshLive(task); changed(); render(); };
    const render = () => {
      clear(wrap);
      wrap.append(h('div', { class: 'st-head' }, h('strong', { text: '💬 ' + t('comments') }), h('span', { class: 'pill', id: 'com-count', text: task.comments.length })));
      const ta = h('textarea', { id: 'com-new', rows: 2, maxlength: 5000, placeholder: t('commentPlaceholder'), 'aria-label': t('commentPlaceholder'), disabled: readOnly });
      const add = async () => {
        const text = str(ta.value, 5000).trim(); if (!text || readOnly) return;
        if (task.comments.length >= MAX_COMMENTS) return;
        ta.disabled = true;
        if (await liveAction([['AddRecord', T.comments, null, { Tache: tid, Texte: text }]])) await after(); else ta.disabled = false;
      };
      // Ctrl+Entrée publie ; Entrée seule fait un retour à la ligne
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); add(); } });
      wrap.append(h('div', { class: 'com-add' }, ta, h('button', { type: 'button', id: 'com-add-btn', text: t('addComment'), disabled: readOnly, onclick: add })));
      const list = h('div', { class: 'com-list' });
      const sorted = task.comments.slice().sort((a, b) => b.at - a.at);
      if (!sorted.length) list.append(h('div', { class: 'hint', text: t('noComments') }));
      sorted.forEach((c) => list.append(h('div', { class: 'com-item', dataset: { id: c.id } },
        h('div', { class: 'com-head' }, h('strong', { title: c.author, text: '👤 ' + personName(c.author, c.authorName) }), h('span', { class: 'hint', title: fmtDateTime(c.at), text: timeAgo(c.at) }),
          // Chacun ne supprime que ses propres commentaires (les règles d'accès Grist l'imposent aussi)
          isMine(c.author) && !readOnly ? h('button', { type: 'button', class: 'small danger', title: t('del'), 'aria-label': t('del'), text: '✕', onclick: async () => {
            if (!(await confirmDlg(t('confirmDeleteComment')))) return;
            if (await liveAction([['RemoveRecord', T.comments, rowNum(c.id)]])) await after();
          } }) : null),
        h('div', { class: 'com-text', text: c.text }))));
      wrap.append(list);
    };
    render();
    return wrap;
  }
  // Suivi du temps : chaque personne a son chronomètre ; saisies écrites immédiatement dans Grist
  function timeSection(task, changed, getEst) {
    const wrap = h('section', { class: 'timetrack', id: 'timetrack', 'aria-label': t('timeTracking') });
    const tid = rowNum(task.id);
    let tick = null;
    const after = async () => { await refreshLive(task); changed(); render(); };
    const sec = (ms) => ms / 1000;
    const render = () => {
      clear(wrap);
      const est = getEst();
      const totalEl = h('strong', { id: 'time-total', text: fmtDur(totalTime(task)) });
      const pctEl = h('span', { class: 'hint', id: 'time-pct' });
      const upd = () => {
        totalEl.textContent = fmtDur(totalTime(task));
        pctEl.textContent = est ? ' / ' + est + ' h — ' + tf('usedOfEstimate', { p: Math.round(totalTime(task) / (est * 3600) * 100) }) : '';
      };
      upd();
      clearInterval(tick);
      if (task.timerStart) tick = setInterval(() => { if (!wrap.isConnected) { clearInterval(tick); return; } upd(); }, 1000);
      wrap.append(h('div', { class: 'st-head' }, h('strong', { text: '⏱ ' + t('timeTracking') }), h('span', {}, t('totalTime') + ' : ', totalEl, pctEl)));
      wrap.append(h('div', { class: 'time-ctl' },
        task.timerStart
          ? h('button', { type: 'button', class: 'danger', id: 'timer-stop', text: '⏹ ' + t('stopTimer'), onclick: async () => {
            const end = Date.now(); const d = Math.min(MAX_ENTRY_S, Math.max(1, Math.round((end - task.timerStart) / 1000)));
            if (await liveAction([['UpdateRecord', T.time, rowNum(task.timerId), { Fin: sec(end), Duree_s: d }]])) await after();
          } })
          : h('button', { type: 'button', class: 'primary', id: 'timer-start', text: '▶ ' + t('startTimer'), disabled: readOnly, onclick: async () => {
            if (await liveAction([['AddRecord', T.time, null, { Tache: tid, Debut: sec(Date.now()), Manuel: false }]])) await after();
          } }),
        task.timerStart ? h('span', { class: 'running', text: '● ' + t('timerRunning') + ' — ' + fmtDateTime(task.timerStart) }) : null));
      const hh = h('input', { type: 'number', id: 'man-h', min: 0, max: 999, step: 1, placeholder: '0', 'aria-label': t('hoursShort'), class: 'num-s', disabled: readOnly });
      const mm = h('input', { type: 'number', id: 'man-m', min: 0, max: 59, step: 1, placeholder: '0', 'aria-label': t('minutesShort'), class: 'num-s', disabled: readOnly });
      const note = h('input', { type: 'text', id: 'man-note', maxlength: 500, placeholder: t('note'), class: 'grow', 'aria-label': t('note'), disabled: readOnly });
      const err = h('span', { class: 'err', id: 'man-err' });
      wrap.append(h('div', { class: 'time-man' }, h('span', { class: 'hint', text: t('manualEntry') }), hh, t('hoursShort'), mm, t('minutesShort'), note,
        h('button', { type: 'button', id: 'man-add', text: '+ ' + t('add'), disabled: readOnly, onclick: async () => {
          const H = hh.value === '' ? 0 : Number(hh.value), M = mm.value === '' ? 0 : Number(mm.value);
          const d = Number.isInteger(H) && Number.isInteger(M) && H >= 0 && H <= 999 && M >= 0 && M <= 59 ? H * 3600 + M * 60 : 0;
          if (d < 60 || d > MAX_ENTRY_S || task.timeEntries.length >= MAX_ENTRIES) { err.textContent = t('badDuration'); return; }
          const end = Date.now();
          if (await liveAction([['AddRecord', T.time, null, { Tache: tid, Debut: sec(end - d * 1000), Fin: sec(end), Duree_s: d, Note: str(note.value, 500).trim(), Manuel: true }]])) await after();
        } }), err));
      const entries = task.timeEntries.slice().sort((a, b) => b.end - a.end);
      if (entries.length) {
        const list = h('div', { class: 'time-list', id: 'time-list' });
        entries.forEach((e) => list.append(h('div', { class: 'time-item', dataset: { id: e.id } },
          h('strong', { text: fmtDurShort(e.duration) }), h('span', { class: 'hint', title: fmtDateTime(e.start) + ' → ' + fmtDateTime(e.end), text: fmtDateTime(e.end) }),
          h('span', { class: 'who', title: e.user, text: '👤 ' + personName(e.user, e.userName) }),
          h('span', { class: 'chip', text: e.manual ? t('manualLabel') : t('timerLabel') }), h('span', { class: 'grow', text: e.note }),
          isMine(e.user) && !readOnly ? h('button', { type: 'button', class: 'small danger', title: t('del'), 'aria-label': t('del'), text: '✕', onclick: async () => {
            if (!(await confirmDlg(t('confirmDeleteEntry')))) return;
            if (await liveAction([['RemoveRecord', T.time, rowNum(e.id)]])) await after();
          } }) : null)));
        wrap.append(h('div', { class: 'hint', text: t('timeEntries') }), list);
      }
    };
    render();
    return { el: wrap, refresh: render };
  }

  function taskDialog(task) {
    // Attendre la fin d'un envoi en cours : les identifiants provisoires sont alors remplacés
    if (syncing) { syncing.then(() => taskDialog(task)); return; }
    const isNew = !task;
    // Commentaires et temps : seulement pour une tâche déjà créée dans Grist
    const live = !isNew && rowNum(task.id) > 0;
    const copySub = (x) => ({ ...x, assigneeIds: x.assigneeIds.slice() });
    const draft = task ? { ...task, attachments: task.attachments.slice(), subtasks: task.subtasks.map(copySub), tagIds: task.tagIds.slice(), custom: Object.assign(Object.create(null), task.custom) } :
      { id: uid(), projectId: ui.project && ui.project !== '-' ? ui.project : '', title: '', description: '', status: 'todo', priority: 'medium', assigneeId: myMemberId(), start: todayStr(), due: '', attachments: [], subtasks: [],
        categoryId: ui.category && ui.category !== '-' ? ui.category : '', tagIds: ui.tag ? [ui.tag] : [], health: '', estHours: null, custom: Object.create(null), comments: [], timeEntries: [], timerStart: null, timerId: '' };
    let liveChanged = false;
    const changed = () => { liveChanged = true; };
    const subHolder = h('div', {});
    const renderSubs = () => { clear(subHolder); subHolder.append(subtaskSection(draft)); };
    renderSubs();
    const f = {
      title: h('input', { name: 'title', value: draft.title, maxlength: 300, required: true }),
      project: h('select', { name: 'project' }, option('', t('noProject'), draft.projectId), S.projects.map((p) => option(p.id, p.name, draft.projectId))),
      status: h('select', { name: 'status' }, STATUSES.map((s) => option(s, t(s), draft.status))),
      priority: h('select', { name: 'priority' }, PRIORITIES.map((p) => option(p, t(p), draft.priority))),
      assignee: h('select', { name: 'assignee' }, option('', '—', draft.assigneeId), S.members.map((m) => option(m.id, m.name, draft.assigneeId))),
      start: h('input', { name: 'start', type: 'date', value: draft.start }),
      due: h('input', { name: 'due', type: 'date', value: draft.due }),
      description: h('textarea', { name: 'description', maxlength: 10000 }),
      category: h('select', { name: 'category' }, option('', t('noCategory'), draft.categoryId), S.categories.map((c) => option(c.id, c.name, draft.categoryId))),
      est: h('input', { name: 'est', type: 'number', min: 0, max: 100000, step: 0.5, value: draft.estHours === null ? '' : draft.estHours })
    };
    f.description.value = draft.description;
    const cf = customInputs(draft);
    const time = live ? timeSection(task, changed, () => hoursIn(f.est.value)) : null;
    f.est.addEventListener('change', () => { if (time) time.refresh(); });
    const attList = h('div', { class: 'list' });
    const renderAtt = () => {
      clear(attList);
      draft.attachments.forEach((a) => attList.append(h('div', { class: 'att' },
        h('span', { class: 'grow', text: '📎 ' + a.name + ' (' + fmtSize(a.size) + ')' }),
        h('button', { type: 'button', class: 'small', text: t('download'), onclick: () => downloadAttachment(a) }),
        h('button', { type: 'button', class: 'small danger', text: t('del'), onclick: () => { draft.attachments = draft.attachments.filter((y) => y !== a); renderAtt(); } }))));
    };
    renderAtt();
    const fileIn = h('input', { type: 'file', multiple: true, 'aria-label': t('addFile'), disabled: readOnly });
    // Les fichiers sont envoyés à Grist tout de suite ; la tâche ne les référence qu'à l'enregistrement
    fileIn.addEventListener('change', async () => {
      for (const file of fileIn.files) {
        if (file.size > MAX_FILE) { toast(t('fileTooBig') + ' ' + file.name); continue; }
        if (draft.attachments.length >= 100) break;
        try {
          const id = await uploadAttachment(file);
          const a = normAttachment({ id, name: file.name, size: file.size });
          if (a) { attMeta.set(Number(a.id), { name: a.name, size: a.size }); draft.attachments.push(a); }
        } catch (e) { toast(t('uploadError') + ' ' + file.name); }
      }
      fileIn.value = ''; renderAtt();
    });
    let tplSel = null;
    if (isNew && S.templates.length) {
      tplSel = h('select', { name: 'template', onchange: () => {
        const tp = S.templates.find((x) => x.id === tplSel.value); if (!tp) return;
        if (tp.title) f.title.value = tp.title;
        f.description.value = tp.description; f.priority.value = tp.priority;
        const s = validDate(f.start.value) || todayStr(); f.start.value = s; f.due.value = addDays(s, tp.durationDays);
        // Le modèle remplace les sous-tâches du brouillon par les siennes
        draft.subtasks = tp.subtasks.map((title) => normSubtask({ id: uid(), title }, (x) => x, curMemberIds()));
        renderSubs();
      } }, option('', t('none'), ''), S.templates.map((tp) => option(tp.id, tp.name, '')));
    }
    const body = [
      tplSel ? h('label', {}, t('fromTemplate'), tplSel) : null,
      h('label', {}, t('title') + ' *', f.title),
      h('div', { class: 'row3' }, h('label', {}, t('project'), f.project), h('label', {}, t('status'), f.status), h('label', {}, t('priority'), f.priority)),
      h('div', { class: 'row3' }, h('label', {}, t('assignee'), f.assignee), h('label', {}, t('start'), f.start), h('label', {}, t('due'), f.due)),
      h('div', { class: 'row3' }, h('label', {}, t('category'), f.category), h('label', {}, t('estimated'), f.est), h('div', { class: 'lbl-like' }, h('span', { text: t('health') }), healthPicker(draft))),
      h('div', { class: 'lbl-like' }, h('span', { text: t('tags') }), tagPicker(draft)),
      h('label', {}, t('description'), f.description),
      cf.el,
      subHolder,
      h('div', {}, h('div', { class: 'hint', text: t('attachments') + ' (20 Mo max.)' }), attList, fileIn),
      live ? null : h('p', { class: 'hint', id: 'save-first', text: t('saveFirst') }),
      time ? time.el : null,
      live ? commentSection(task, changed) : null
    ];
    const read = () => ({
      title: str(f.title.value, 300).trim(), projectId: projById(f.project.value) ? f.project.value : '',
      status: oneOf(f.status.value, STATUSES, 'todo'), priority: oneOf(f.priority.value, PRIORITIES, 'medium'),
      assigneeId: memberById(f.assignee.value) ? f.assignee.value : '', start: validDate(f.start.value), due: validDate(f.due.value),
      description: str(f.description.value, 10000),
      categoryId: catById(f.category.value) ? f.category.value : '',
      tagIds: draft.tagIds.filter((id) => tagById(id)).slice(0, MAX_TAGS_PER_TASK),
      health: oneOf(draft.health, HEALTHS, ''),
      estHours: hoursIn(f.est.value),
      custom: cf.read()
    });
    const left = h('span', { class: 'left' },
      !isNew ? h('button', { type: 'button', class: 'danger', text: t('del'), onclick: async () => {
        if (await confirmDlg(t('confirmDeleteTask'))) { S.tasks = S.tasks.filter((y) => y.id !== task.id); persist(); dlg.close(); renderBody(); }
      } }) : null, ' ',
      h('button', { type: 'button', text: t('saveAsTemplate'), onclick: () => {
        const v = read(); if (!v.title) return;
        const dur = v.start && v.due ? Math.round((toUTC(v.due) - toUTC(v.start)) / DAY) : 5;
        S.templates.push({ id: uid(), name: v.title, title: v.title, description: v.description, priority: v.priority, durationDays: intIn(dur, 0, 3650, 5),
          subtasks: sortedSubs(draft, false).map((x) => x.title).slice(0, 100) });
        persist(); toast(t('tplFromTask'));
      } }));
    const dlg = modal(isNew ? t('newTask') : t('edit'), body, () => {
      const v = read();
      if (!v.title) return t('titleRequired');
      if (v.start && v.due && v.due < v.start) return t('dueBeforeStart');
      if (f.est.value !== '' && v.estHours === null) return t('estimated') + ' ?';
      const cfErr = cf.check(); if (cfErr) return cfErr;
      fixBlockers(draft.subtasks);
      if (isNew) { S.tasks.push({ ...draft, ...v, attachments: draft.attachments, subtasks: draft.subtasks, createdAt: Date.now() }); persist(); }
      else { Object.assign(task, v, { attachments: draft.attachments, subtasks: draft.subtasks }); touch(task); }
      renderBody();
    }, left);
    dlg.id = 'task-dialog';
    // Commentaires et temps sont enregistrés au fil de l'eau : on rafraîchit la page à la fermeture
    dlg.addEventListener('close', () => { if (liveChanged && S && !dirty) startApp(); });
  }

  function projectDialog(p) {
    if (syncing) { syncing.then(() => projectDialog(p)); return; }
    const name = h('input', { name: 'name', value: p ? p.name : '', maxlength: 120 });
    const col = h('input', { name: 'color', type: 'color', value: p ? p.color : PALETTE[S.projects.length % PALETTE.length] });
    const desc = h('textarea', { name: 'description', maxlength: 2000 }); desc.value = p ? p.description : '';
    modal(p ? t('edit') : t('newProject'), [h('div', { class: 'row2' }, h('label', {}, t('name') + ' *', name), h('label', {}, t('color'), col)), h('label', {}, t('description'), desc)], () => {
      const v = { name: str(name.value, 120).trim(), color: COLOR_RE.test(col.value) ? col.value.toLowerCase() : PALETTE[0], description: str(desc.value, 2000) };
      if (!v.name) return t('titleRequired');
      if (p) Object.assign(p, v); else S.projects.push({ id: uid(), ...v });
      persist(); renderBody();
    });
  }

  function templateDialog(tp) {
    if (syncing) { syncing.then(() => templateDialog(tp)); return; }
    const f = {
      name: h('input', { name: 'name', value: tp ? tp.name : '', maxlength: 120 }),
      title: h('input', { name: 'title', value: tp ? tp.title : '', maxlength: 300 }),
      priority: h('select', { name: 'priority' }, PRIORITIES.map((p) => option(p, t(p), tp ? tp.priority : 'medium'))),
      dur: h('input', { name: 'duration', type: 'number', min: 0, max: 3650, value: tp ? tp.durationDays : 5 }),
      desc: h('textarea', { name: 'description', maxlength: 10000 }),
      subs: h('textarea', { name: 'subtasks', maxlength: 31000, rows: 5 })
    };
    f.desc.value = tp ? tp.description : '';
    f.subs.value = tp ? tp.subtasks.join('\n') : '';
    modal(tp ? t('edit') : t('newTemplate'), [
      h('div', { class: 'row2' }, h('label', {}, t('name') + ' *', f.name), h('label', {}, t('title'), f.title)),
      h('div', { class: 'row2' }, h('label', {}, t('priority'), f.priority), h('label', {}, t('durationDays'), f.dur)),
      h('label', {}, t('description'), f.desc),
      h('label', {}, t('tplSubtasks'), f.subs)], () => {
      const v = { name: str(f.name.value, 120).trim(), title: str(f.title.value, 300).trim(), priority: oneOf(f.priority.value, PRIORITIES, 'medium'),
        durationDays: intIn(f.dur.value, 0, 3650, 5), description: str(f.desc.value, 10000), subtasks: normTplSubtasks(f.subs.value) };
      if (!v.name) return t('titleRequired');
      if (tp) Object.assign(tp, v); else S.templates.push({ id: uid(), ...v });
      persist(); renderBody();
    });
  }

  /* ===================== 12. Exports / imports ===================== */
  function downloadBytes(bytes, name) {
    // Toujours en téléchargement, jamais affiché dans le navigateur (évite l'exécution de HTML/SVG joints)
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
    const a = h('a', { href: url, download: name.replace(/[\\/:*?"<>|\u0000-\u001F]/g, '_') || 'fichier' });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  // Pièces jointes : stockées par Grist, échangées avec un jeton temporaire de l'instance
  async function uploadAttachment(file) {
    const tk = await token(false);
    const fd = new FormData(); fd.append('upload', file, file.name);
    const res = await fetch(tk.baseUrl + '/attachments?auth=' + encodeURIComponent(tk.token), { method: 'POST', body: fd, credentials: 'omit', headers: { 'X-Requested-With': 'XMLHttpRequest' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const ids = await res.json();
    if (!Array.isArray(ids) || !Number.isInteger(ids[0]) || ids[0] <= 0) throw new Error('Réponse inattendue');
    return ids[0];
  }
  async function downloadAttachment(a) {
    try {
      const tk = await token(true);
      const res = await fetch(tk.baseUrl + '/attachments/' + Number(a.id) + '/download?auth=' + encodeURIComponent(tk.token), { credentials: 'omit', headers: { 'X-Requested-With': 'XMLHttpRequest' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      downloadBytes(await res.arrayBuffer(), a.name);
    } catch (e) { toast(t('downloadError')); }
  }
  function exportCsv() {
    const cell = (v) => {
      let s = String(v == null ? '' : v);
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;          // neutralise les formules dans Excel/LibreOffice
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const hrs = (sec) => (sec ? (Math.round(sec / 36) / 100).toString().replace('.', lang === 'fr' ? ',' : '.') : '');
    const head = [t('type'), t('title'), t('parentTask'), t('project'), t('status'), t('priority'), t('assignee'), t('start'), t('due'), t('estHours'), t('progress'), t('recurrence'), t('blockedBy'), t('description'), t('attachments'),
      t('category'), t('tags'), t('health'), t('totalTime') + ' (h)', t('comments'), ...S.customFields.map((f) => f.name)];
    const lines = [head.map(cell).join(';')];
    const blanks = 5 + S.customFields.length;
    S.tasks.forEach((x) => {
      lines.push([t('task'), x.title, '', projName(x.projectId), t(x.status), t(x.priority), memberName(x.assigneeId), x.start, x.due, x.estHours === null ? '' : x.estHours, progressOf(x) + ' %', '', '', x.description, x.attachments.length,
        catName(x.categoryId, ''), x.tagIds.map(tagName).join(', '), x.health ? t('h' + x.health) : '', hrs(totalTime(x)), x.comments.length,
        ...S.customFields.map((f) => cfText(f, x.custom[f.id]))].map(cell).join(';'));
      x.subtasks.forEach((st) => {
        const b = blockerOf(x, st);
        lines.push([(st.type === 'milestone' ? t('milestone') : t('subtask')) + (st.archived ? ' (' + t('archiveTitle').toLowerCase() + ')' : ''), st.title, x.title, projName(x.projectId), t(st.status), t(st.priority),
          st.assigneeIds.map(memberName).join(', '), st.start, st.due, st.hours === null ? '' : st.hours, '', recLabel(st.recurrence), b ? b.title : '', st.description, '', ...Array(blanks).fill('')].map(cell).join(';'));
      });
    });
    downloadBytes(new TextEncoder().encode('﻿' + lines.join('\r\n')), 'taches-' + todayStr() + '.csv');
  }

  /* ===================== 13. Démarrage ===================== */
  async function boot() {
    lang = resolveLang(loadPrefs().lang);
    if (typeof grist === 'undefined') { screen(t('appTitle'), t('noGrist')); return; }
    grist.ready({ requiredAccess: 'full' });
    screen(t('appTitle'), t('connecting'));
    let missing;
    try { missing = await missingSchema(); } catch (e) { screen(t('appTitle'), t('needFull')); return; }
    if (missing.length) {
      const all = missing.length === SCHEMA.length && missing.every((x) => !x.cols);
      // Aucune modification de structure sans l'accord explicite de l'utilisateur
      screen(all ? t('setupTitle') : t('upgradeTitle'), all ? t('setupText') : t('upgradeText') + ' ' + missing.map((x) => x.table + (x.cols ? ' (' + x.cols.map((c) => c[0]).join(', ') + ')' : '')).join(' ; '),
        all ? t('setupBtn') : t('upgradeBtn'), async () => { await createSchema(missing); await start(); });
      return;
    }
    await start();
  }
  async function start() {
    me = await whoAmI();
    readOnly = !me || me.access === 'viewers';
    document.body.classList.toggle('readonly', readOnly);
    S = await loadModel(); base = clone(S);
    startApp();
    // Modifications faites par d'autres : signal de Grist sur la table liée, et relecture régulière
    grist.onRecords(() => reload());
    setInterval(() => { if (!document.hidden) reload(); }, 15000);
  }
  boot();
})();
