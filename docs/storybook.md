# Stories Storybook shadcn

Dans `libs/ui/src/lib/shadcn/**/*.stories.ts`, les composants importés depuis `.` sont enregistrés dans `components` avec un alias préfixé `Shadcn` et utilisés avec ce préfixe dans les templates : `ShadcnSelect: Select`, `ShadcnSelectTrigger: SelectTrigger`, `ShadcnButton: Button`, puis `<ShadcnSelect>`, `<ShadcnButton>`.

- **Pourquoi** : les templates sont des template strings (`/* html */`) formatées par Prettier comme du HTML, qui met en minuscules les balises correspondant à un élément natif (`<Select>` → `<select>`, `<Button>` → `<button>`, `<Input>` → `<input>`). Vue les résout alors comme des éléments natifs, ce qui casse la story sans erreur de compilation (ex. : « Injection Symbol(reka-ui…SelectRootContext) not found. Component must be used within SelectRoot »). Le préfixe `Shadcn` évite toute collision.
- **Périmètre** : tous les composants, même sans collision aujourd'hui (Carousel, Breadcrumb…), par cohérence. Les stories `CA*` (composants maison) ne sont pas concernées.
- **Exemples** : `libs/ui/src/lib/shadcn/card/Card.stories.ts`, `libs/ui/src/lib/shadcn/select/Select.stories.ts`.
- **Vérification** après modification d'une story : `npx vue-tsc --noEmit -p libs/ui/tsconfig.storybook.json` et `npx eslint -c apps/frontend/eslint.config.mjs <fichier>`.
