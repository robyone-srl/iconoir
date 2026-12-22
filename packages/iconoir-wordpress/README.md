# Iconoir Picker per WordPress

Plugin che aggiunge un selettore di icone ai campi di testo del backend. Nel campo viene salvata la classe CSS, per esempio `iconoir-bone-solid`.

Nel sito pubblico carica solo le regole CSS delle icone presenti nella pagina. Non serve quindi caricare anche `iconoir.css`.

## Creare lo zip

Dalla root della repository, dopo ogni aggiornamento delle icone:

```
pnpm run build css
```

La build crea anche lo zip da installare: `packages/iconoir-wordpress/dist/iconoir-picker.zip`. In WordPress: Plugin > Aggiungi nuovo > Carica plugin. Per aggiornare, carica il nuovo zip e conferma la sostituzione.

## Attivare il selettore su un campo

Aggiungi la classe `iconoir-picker` al campo di testo, oppure a un elemento che lo contiene. Esempio con CMB2:

```php
'attributes' => array(
    'class' => 'regular-text iconoir-picker',
),
```

Con ACF, scrivi `iconoir-picker` nella classe del contenitore del campo.

## Icone aggiunte via JavaScript o AJAX

Il plugin vede solo le icone già presenti nell'HTML della pagina. Se il sito ne aggiunge altre in seguito, attiva "Carica il CSS completo" in Impostazioni > Generali.

## Versione

La versione è quella di Iconoir più la data di compilazione, per esempio `7.12.2.20261222`. La imposta la build.
