import './assets/sass/index.scss';
import 'iconify-icon';
import OverlayLoader from '@components/global/elements/OverlayLoader.vue';
import ParameterCategory from '@components/global/parameters/ParameterCategory.vue';
import ParameterCheckbox from '@components/global/parameters/ParameterCheckbox.vue';
import ParameterColor from '@components/global/parameters/ParameterColor.vue';
import ParameterColorRamp from '@components/global/parameters/ParameterColorRamp.vue';
import ParameterDivider from '@components/global/parameters/ParameterDivider.vue';
import ParameterGrid from '@components/global/parameters/ParameterGrid.vue';
import ParameterGroup from '@components/global/parameters/ParameterGroup.vue';
import ParameterRadio from '@components/global/parameters/ParameterRadio.vue';
import ParameterRadioOption from '@components/global/parameters/ParameterRadioOption.vue';
import ParameterSlider from '@components/global/parameters/ParameterSlider.vue';
import LgvButton from '@lib/components/base/LgvButton.vue';
import LgvDescriptionElement from '@lib/components/base/LgvDescriptionElement.vue';
import LgvDescriptionList from '@lib/components/base/LgvDescriptionList.vue';
import LgvDialog from '@lib/components/base/LgvDialog.vue';
import LgvFooter from '@lib/components/base/LgvFooter.vue';
import LgvLink from '@lib/components/base/LgvLink.vue';
import LgvSelect from '@lib/components/base/LgvSelect.vue';
import LgvBadge from '@lib/components/custom/LgvBadge.vue';
import LgvLogBlock from '@lib/components/custom/LgvLogBlock.vue';
import LgvNotification from '@lib/components/custom/LgvNotification.vue';
import LgvPlanetHero from '@lib/components/custom/LgvPlanetHero.vue';
import LgvFloatingPanel from '@lib/components/floating/LgvFloatingPanel.vue';
import LgvFloatingWrapper from '@lib/components/floating/LgvFloatingWrapper.vue';
import LgvCollapsibleSection from '@lib/components/layout/LgvCollapsibleSection.vue';
import LgvResizableHContainer from '@lib/components/layout/LgvResizableHContainer.vue';
import LgvResizableVContainer from '@lib/components/layout/LgvResizableVContainer.vue';
import LgvTabGroup from '@lib/components/layout/LgvTabGroup.vue';
import { createHead } from '@unhead/vue/client';
import { createApp } from 'vue';
import App from './App.vue';
import * as i18nConfig from './i18n.config';
import router from './router.config';

createApp(App)
  .use(router)
  .use(i18nConfig.i18n)
  .use(createHead())
  // Component library components
  .component('LgvButton', LgvButton)
  .component('LgvDescriptionElement', LgvDescriptionElement)
  .component('LgvDescriptionList', LgvDescriptionList)
  .component('LgvDialog', LgvDialog)
  .component('LgvFooter', LgvFooter)
  .component('LgvLink', LgvLink)
  .component('LgvSelect', LgvSelect)
  .component('LgvBadge', LgvBadge)
  .component('LgvLogBlock', LgvLogBlock)
  .component('LgvNotification', LgvNotification)
  .component('LgvPlanetHero', LgvPlanetHero)
  .component('LgvFloatingPanel', LgvFloatingPanel)
  .component('LgvFloatingWrapper', LgvFloatingWrapper)
  .component('LgvCollapsibleSection', LgvCollapsibleSection)
  .component('LgvResizableHContainer', LgvResizableHContainer)
  .component('LgvResizableVContainer', LgvResizableVContainer)
  .component('LgvTabGroup', LgvTabGroup)
  // Parameter components
  .component('ParameterSlider', ParameterSlider)
  .component('ParameterRadio', ParameterRadio)
  .component('ParameterRadioOption', ParameterRadioOption)
  .component('ParameterColor', ParameterColor)
  .component('ParameterColorRamp', ParameterColorRamp)
  .component('ParameterDivider', ParameterDivider)
  .component('ParameterCategory', ParameterCategory)
  .component('ParameterCheckbox', ParameterCheckbox)
  .component('ParameterGroup', ParameterGroup)
  .component('ParameterGrid', ParameterGrid)
  .component('OverlayLoader', OverlayLoader)
  .mount('#app');
