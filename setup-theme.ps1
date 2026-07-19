# 1. Créer le dossier des composants s'il n'existe pas
$componentsDir = "src/components"
if (-not (Test-Path $componentsDir)) {
    New-Item -ItemType Directory -Force -Path $componentsDir | Out-Null
    Write-Host "✔ Dossier $componentsDir créé." -ForegroundColor Green
}

# 2. Créer le composant ThemeToggle.jsx
$themeToggleCode = @'
import React, { useState, useEffect } from 'react';

export default function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <button
      onClick={() => setDarkMode(!darkMode)}
      className="p-2 mx-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors border border-gray-300 dark:border-gray-600 font-bold"
      title="Changer le mode"
    >
      {darkMode ? '☀️ Light' : '🌙 Dark'}
    </button>
  );
}
'@

Set-Content -Path "$componentsDir/ThemeToggle.jsx" -Value $themeToggleCode -Encoding UTF8
Write-Host "✔ Composant ThemeToggle.jsx créé avec succès." -ForegroundColor Green

# 3. Message pour le développeur
Write-Host "`n🚀 Fin de la configuration ! Il vous reste juste à importer <ThemeToggle /> dans votre Navbar." -ForegroundColor Cyan