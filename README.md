# AulaNotas

Aplicación web progresiva para registro docente. Android-first, instalable desde Chrome y disponible offline después de la primera carga.

## Publicación
El sitio se sirve desde la raíz del repositorio. GitHub Pages debe configurarse con **Build and deployment → Source: GitHub Actions**. El flujo `.github/workflows/pages.yml` publica automáticamente cada actualización de `main`.

## Funciones
- Perfiles docentes locales e independientes, PIN opcional (no cifra los datos).
- Cursos, estudiantes, evaluaciones y notas editables.
- Escala 0–20, estados NP e I configurables.
- Ponderaciones por curso y promedios ponderados.
- Consulta por estudiante, exportación CSV y respaldo/importación JSON.
- Datos iniciales de Inglés: 5.º y 6.º Primaria y 3.º Secundaria.

## Privacidad y respaldo
Los datos se guardan en localStorage del navegador y no se sincronizan entre dispositivos. Exporta respaldos JSON con frecuencia. No usar como único registro oficial hasta validar el flujo de trabajo y los cálculos.
