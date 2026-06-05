import { $expose } from 'Tools';
import { SiteSettingState } from 'src/types';
import { colors } from '../ui/components/Variables';

class CustomService {
  constructor() {
    this.name = 'Contour';
    this.logo = '/assets/images/logo/contour-default-logo.png';
    this.primary_color = '#4486f4';
    this.primary_lighten_color = null;
    this.primary_lighter_color = null;
    this.primary_darken_color = null;
    this.secondary_color = '#FFFFFF';
    this.isSSOEnabled = false;
    this.version = null;
    this.isMFAEnabled = false;
    this.emailFooter = null;
  }

  init(settings) {
    this.name = settings.name || this.name;
    this.logo = settings.logo || this.logo;
    this.primary_color = settings.primaryColor || this.primary_color;
    this.secondary_color = settings.secondaryColor || this.secondary_color;
    this.version = settings.cordappVersion || this.version;
    this.emailFooter = settings.customEmailFooter || this.emailFooter;
    this.isMFAEnabled = settings.setting.MFA === SiteSettingState.ENABLE;
    this.isSSOEnabled = settings.setting.SAML === SiteSettingState.ENABLE;
    this.update();
  }

  shadeColor = (color, percent) => {
    var R = parseInt(color.substring(1, 3), 16);
    var G = parseInt(color.substring(3, 5), 16);
    var B = parseInt(color.substring(5, 7), 16);

    R = parseInt((R * (100 + percent)) / 100);
    G = parseInt((G * (100 + percent)) / 100);
    B = parseInt((B * (100 + percent)) / 100);

    R = R < 255 ? R : 255;
    G = G < 255 ? G : 255;
    B = B < 255 ? B : 255;

    var RR = R.toString(16).length == 1 ? '0' + R.toString(16) : R.toString(16);
    var GG = G.toString(16).length == 1 ? '0' + G.toString(16) : G.toString(16);
    var BB = B.toString(16).length == 1 ? '0' + B.toString(16) : B.toString(16);

    return '#' + RR + GG + BB;
  };

  isLightColor = color => {
    const r = parseInt(color.substring(1, 3), 16);
    const g = parseInt(color.substring(3, 5), 16);
    const b = parseInt(color.substring(5, 7), 16);

    return r * 0.299 + g * 0.587 + b * 0.114 > 186;
  };

  pickHoverBackgroundColor = (primaryColor, secondaryColor) => {
    // if the secondary color is a dark color, return lighter primary color, vice versa
    return this.shadeColor(
      primaryColor,
      this.isLightColor(secondaryColor) ? 20 : -20
    );
  };

  update() {
    let style = document.getElementById('contourstyle');

    if (!style) {
      style = document.createElement('style');
      style.id = 'contourstyle';
      document.head.appendChild(style);
    }

    const primaryColor = this.primary_color;
    const secondaryColor = this.secondary_color;
    const primaryLighterColor = this.shadeColor(primaryColor, 45);
    const primaryLightenColor = this.shadeColor(primaryColor, 25);
    const primaryDarkenColor = this.shadeColor(primaryColor, -25);
    const hoverBackgroundColor = this.pickHoverBackgroundColor(
      primaryColor,
      secondaryColor
    );

    this.primary_lighter_color = primaryLighterColor;
    this.primary_lighten_color = primaryLightenColor;
    this.primary_darken_color = primaryDarkenColor;

    style.innerText = `
            .contour-navbar .navbar-btn-avatar {
                color: ${secondaryColor};
                background-color: ${primaryColor}; 
            }
            .overlap,
            .save-changes,
            .vt-btn:not(.is-danger),
            .is-text-primary:not([disabled]) {
                color: ${primaryColor};
            }
            .vt-btn:not(.is-link):not([disabled]) {
                border-color: ${primaryColor};
            }
            .vt-btn.is-primary:not([disabled]) { 
                color: ${secondaryColor};
                background-color: ${primaryColor}; 
            }
            .vt-btn.is-primary:not([disabled]):hover {
                color: ${secondaryColor};
                background-color: ${hoverBackgroundColor}; 
            }
            .login-background,
            .contour-sidemenu-brand,
            .contour-sidemenu.is-primary,
            .dp-side-container.is-primary {
                color: ${colors.white};
                background-color: ${colors.slateGray};
            }
            .contour-sidemenu-item.is-active,
            .dp-side .dp-side-options .dp-side-option-item.is-active,
            .dp-side .dp-side-options .dp-side-option-subitem.is-active {
                border-left-color: ${colors.functionalBlue};
            }
        `;
  }
}

/** @deprecated use app modules and theme context instead.
 * one or more legacy modal still depends on this as they do not have context.
 * ie. they manually mount/render the component via react-dom
 * can potentially obsolete this service by manually referencing the redux store.
 * */
const customService = new CustomService();
$expose('customService', customService);
export { customService };
