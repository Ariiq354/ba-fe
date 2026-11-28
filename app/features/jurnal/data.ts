export const JURNAL_LIST_KEY = "jurnal-list";
export const JURNAL_TEMPLATE_OPTIONS_KEY = "jurnal-template-options";

export function clearJurnalTemplateOptionsCache() {
  clearNuxtData(JURNAL_TEMPLATE_OPTIONS_KEY);
}
