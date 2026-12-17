/* eslint-disable */
// AUTO-GENERATED FROM D:\Gopinath M\Dinamic college website\docs\wordpress-blocks\*\block.json
// Do not edit by hand; re-run: node scripts/sync-wp-blocks.mjs

export interface WpBlockStyleVariation {
  name: string;
  label: string;
  isDefault?: boolean;
}

export interface WpCoreBlockSchema {
  name: string;
  title: string;
  category: string;
  description: string;
  keywords: string[];
  parent?: string[];
  hasTagName: boolean;
  styles: WpBlockStyleVariation[];
  supports: {
    anchor: boolean;
    ariaLabel: boolean;
    html: boolean;
    customClassName: boolean;
    allowedBlocks: boolean;
    align: boolean | string[];
    shadow: boolean;
    positionSticky: boolean;
    color?: {
      text: boolean;
      background: boolean;
      gradients: boolean;
      link: boolean;
      heading: boolean;
      button: boolean;
      enableContrastChecker: boolean;
      defaultControls: Record<string, boolean>;
    };
    background?: {
      backgroundImage: boolean;
      backgroundSize: boolean;
      gradient: boolean;
      defaultControls: Record<string, boolean>;
    };
    border?: {
      color: boolean;
      radius: boolean;
      style: boolean;
      width: boolean;
      defaultControls: Record<string, boolean>;
    };
    dimensions?: {
      minHeight: boolean;
      minWidth: boolean;
      width: boolean;
      aspectRatio: boolean;
      defaultControls: Record<string, boolean>;
    };
    spacing?: {
      padding: boolean | string[] | Record<string, any>;
      margin: boolean | string[] | Record<string, any>;
      blockGap: boolean | string[] | Record<string, any>;
      defaultControls: Record<string, boolean>;
    };
    typography?: {
      fontSize: boolean;
      lineHeight: boolean;
      textAlign: boolean;
      fontFamily: boolean;
      fontWeight: boolean;
      fontStyle: boolean;
      textTransform: boolean;
      textDecoration: boolean;
      letterSpacing: boolean;
      writingMode: boolean;
      defaultControls: Record<string, boolean>;
    };
    filter?: {
      duotone: boolean;
    };
    layout: boolean | Record<string, any>;
  };
}

export const WP_CORE_BLOCK_SCHEMAS: Record<string, WpCoreBlockSchema> = {
  "accordion": {
    "name": "core/accordion",
    "title": "Accordion",
    "category": "design",
    "description": "Displays a foldable layout that groups content in collapsible sections.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": true,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": true
    }
  },
  "accordion-heading": {
    "name": "core/accordion-heading",
    "title": "Accordion Heading",
    "category": "design",
    "description": "Displays a heading that toggles the accordion panel.",
    "keywords": [],
    "parent": [
      "core/accordion-item"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": false,
        "blockGap": false,
        "defaultControls": {
          "padding": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true,
          "fontFamily": true
        }
      },
      "layout": false
    }
  },
  "accordion-item": {
    "name": "core/accordion-item",
    "title": "Accordion Item",
    "category": "design",
    "description": "Wraps the heading and panel in one unit.",
    "keywords": [],
    "parent": [
      "core/accordion"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowEditing": false
      }
    }
  },
  "accordion-panel": {
    "name": "core/accordion-panel",
    "title": "Accordion Panel",
    "category": "design",
    "description": "Contains the hidden or revealed content beneath the heading.",
    "keywords": [],
    "parent": [
      "core/accordion-item"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": true,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": false,
        "blockGap": true,
        "defaultControls": {
          "padding": true,
          "blockGap": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowEditing": false
      }
    }
  },
  "archives": {
    "name": "core/archives",
    "title": "Archives",
    "category": "widgets",
    "description": "Display a date archive of your posts.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": false,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "audio": {
    "name": "core/audio",
    "title": "Audio",
    "category": "media",
    "description": "Embed a simple audio player.",
    "keywords": [
      "music",
      "sound",
      "podcast",
      "recording"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": false,
        "gradients": false,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "link": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "layout": false
    }
  },
  "avatar": {
    "name": "core/avatar",
    "title": "Avatar",
    "category": "theme",
    "description": "Add a user’s avatar.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": false,
        "gradients": false,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "filter": {
        "duotone": true
      },
      "layout": false
    }
  },
  "block": {
    "name": "core/block",
    "title": "Pattern",
    "category": "reusable",
    "description": "Reuse this design across your site.",
    "keywords": [
      "reusable"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": false,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "breadcrumbs": {
    "name": "core/breadcrumbs",
    "title": "Breadcrumbs",
    "category": "theme",
    "description": "Display a breadcrumb trail showing the path to the current page.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": false,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "button": {
    "name": "core/button",
    "title": "Button",
    "category": "design",
    "description": "Prompt visitors to take action with a button-style link.",
    "keywords": [
      "link"
    ],
    "parent": [
      "core/buttons"
    ],
    "hasTagName": true,
    "styles": [
      {
        "name": "fill",
        "label": "Fill",
        "isDefault": true
      },
      {
        "name": "outline",
        "label": "Outline"
      }
    ],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": false,
        "minWidth": false,
        "width": true,
        "aspectRatio": false,
        "defaultControls": {
          "width": true
        }
      },
      "spacing": {
        "padding": [
          "horizontal",
          "vertical"
        ],
        "margin": false,
        "blockGap": false,
        "defaultControls": {
          "padding": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "buttons": {
    "name": "core/buttons",
    "title": "Buttons",
    "category": "design",
    "description": "Prompt visitors to take action with a group of button-style links.",
    "keywords": [
      "link"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": [
          "horizontal",
          "vertical"
        ],
        "defaultControls": {
          "blockGap": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowSwitching": false,
        "allowInheriting": false,
        "default": {
          "type": "flex"
        }
      }
    }
  },
  "calendar": {
    "name": "core/calendar",
    "title": "Calendar",
    "category": "widgets",
    "description": "A calendar of your site’s posts.",
    "keywords": [
      "posts",
      "archive"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": false,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "categories": {
    "name": "core/categories",
    "title": "Terms List",
    "category": "widgets",
    "description": "Display a list of all terms of a given taxonomy.",
    "keywords": [
      "categories"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "code": {
    "name": "core/code",
    "title": "Code",
    "category": "text",
    "description": "Display code snippets that respect your spacing and tabs.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "width": true,
          "color": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "column": {
    "name": "core/column",
    "title": "Column",
    "category": "design",
    "description": "A single column within a columns block.",
    "keywords": [],
    "parent": [
      "core/columns"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": true,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": false,
        "blockGap": true,
        "defaultControls": {
          "padding": true,
          "blockGap": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": true
    }
  },
  "columns": {
    "name": "core/columns",
    "title": "Columns",
    "category": "design",
    "description": "Display content in multiple columns, with blocks added to each column.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": {
          "__experimentalDefault": "2em",
          "sides": [
            "horizontal",
            "vertical"
          ]
        },
        "defaultControls": {
          "padding": true,
          "blockGap": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowSwitching": false,
        "allowInheriting": false,
        "allowEditing": false,
        "default": {
          "type": "flex",
          "flexWrap": "nowrap"
        }
      }
    }
  },
  "comment-author-name": {
    "name": "core/comment-author-name",
    "title": "Comment Author Name",
    "category": "theme",
    "description": "Displays the name of the author of the comment.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comment-content": {
    "name": "core/comment-content",
    "title": "Comment Content",
    "category": "theme",
    "description": "Displays the contents of a comment.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": [
          "horizontal",
          "vertical"
        ],
        "margin": false,
        "blockGap": false,
        "defaultControls": {
          "padding": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comment-date": {
    "name": "core/comment-date",
    "title": "Comment Date",
    "category": "theme",
    "description": "Displays the date on which the comment was posted.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comment-edit-link": {
    "name": "core/comment-edit-link",
    "title": "Comment Edit Link",
    "category": "theme",
    "description": "Displays a link to edit the comment in the WordPress Dashboard. This link is only visible to users with the edit comment capability.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comment-reply-link": {
    "name": "core/comment-reply-link",
    "title": "Comment Reply Link",
    "category": "theme",
    "description": "Displays a link to reply to a comment.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comment-template": {
    "name": "core/comment-template",
    "title": "Comment Template",
    "category": "design",
    "description": "Contains the block elements used to display a comment, like the title, date, author, avatar and more.",
    "keywords": [],
    "parent": [
      "core/comments"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comments": {
    "name": "core/comments",
    "title": "Comments",
    "category": "theme",
    "description": "An advanced block that allows displaying post comments using different visual configurations.",
    "keywords": [],
    "hasTagName": true,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comments-pagination": {
    "name": "core/comments-pagination",
    "title": "Comments Pagination",
    "category": "theme",
    "description": "Displays a paginated navigation to next/previous set of comments, when applicable.",
    "keywords": [],
    "parent": [
      "core/comments"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowSwitching": false,
        "allowInheriting": false,
        "default": {
          "type": "flex"
        }
      }
    }
  },
  "comments-pagination-next": {
    "name": "core/comments-pagination-next",
    "title": "Comments Next Page",
    "category": "theme",
    "description": "Displays the next comment's page link.",
    "keywords": [],
    "parent": [
      "core/comments-pagination"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": false,
        "blockGap": false,
        "defaultControls": {
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comments-pagination-numbers": {
    "name": "core/comments-pagination-numbers",
    "title": "Comments Page Numbers",
    "category": "theme",
    "description": "Displays a list of page numbers for comments pagination.",
    "keywords": [],
    "parent": [
      "core/comments-pagination"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "padding": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comments-pagination-previous": {
    "name": "core/comments-pagination-previous",
    "title": "Comments Previous Page",
    "category": "theme",
    "description": "Displays the previous comment's page link.",
    "keywords": [],
    "parent": [
      "core/comments-pagination"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": false,
        "blockGap": false,
        "defaultControls": {
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "comments-title": {
    "name": "core/comments-title",
    "title": "Comments Title",
    "category": "theme",
    "description": "Displays a title with the number of comments.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true,
          "__experimentalFontFamily": true,
          "__experimentalFontStyle": true,
          "__experimentalFontWeight": true
        }
      },
      "layout": false
    }
  },
  "cover": {
    "name": "core/cover",
    "title": "Cover",
    "category": "media",
    "description": "Add an image or video with a text overlay.",
    "keywords": [],
    "hasTagName": true,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": true,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": false,
        "gradients": false,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": false,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": false,
        "minWidth": true,
        "width": false,
        "aspectRatio": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": true,
        "defaultControls": {
          "padding": true,
          "blockGap": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "filter": {
        "duotone": true
      },
      "layout": {
        "allowJustification": false
      }
    }
  },
  "details": {
    "name": "core/details",
    "title": "Details",
    "category": "text",
    "description": "Hide and show additional content.",
    "keywords": [
      "summary",
      "toggle",
      "disclosure"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": true,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": false,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": false,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": true,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowEditing": false
      }
    }
  },
  "embed": {
    "name": "core/embed",
    "title": "Embed",
    "category": "embed",
    "description": "Add a block that displays content pulled from other sites, like Twitter or YouTube.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "layout": false
    }
  },
  "file": {
    "name": "core/file",
    "title": "File",
    "category": "media",
    "description": "Add a link to a downloadable file.",
    "keywords": [
      "document",
      "pdf",
      "download"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "footnotes": {
    "name": "core/footnotes",
    "title": "Footnotes",
    "category": "text",
    "description": "Display footnotes added to the page.",
    "keywords": [
      "references"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "link": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": false,
          "color": false,
          "width": false,
          "style": false
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "freeform": {
    "name": "core/freeform",
    "title": "Classic",
    "category": "text",
    "description": "Use the classic WordPress editor.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": true,
      "customClassName": false,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "gallery": {
    "name": "core/gallery",
    "title": "Gallery",
    "category": "media",
    "description": "Display multiple images in a rich gallery.",
    "keywords": [
      "images",
      "photos"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": {
          "sides": [
            "horizontal",
            "vertical"
          ],
          "__experimentalDefault": "var( --wp--style--gallery-gap-default, var( --gallery-block--gutter-size, var( --wp--style--block-gap, 0.5em ) ) )"
        },
        "defaultControls": {
          "blockGap": true,
          "margin": false,
          "padding": false
        }
      },
      "filter": {
        "duotone": true
      },
      "layout": {
        "allowSwitching": false,
        "allowInheriting": false,
        "allowEditing": true,
        "allowOrientation": false,
        "allowJustification": false,
        "allowVerticalAlignment": false,
        "allowWrap": false,
        "allowSizingOnChildren": true,
        "default": {
          "type": "flex"
        }
      }
    }
  },
  "group": {
    "name": "core/group",
    "title": "Group",
    "category": "design",
    "description": "Gather blocks in a layout container.",
    "keywords": [
      "container",
      "wrapper",
      "row",
      "section"
    ],
    "hasTagName": true,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": true,
      "html": false,
      "customClassName": true,
      "allowedBlocks": true,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": true,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": [
          "horizontal",
          "vertical"
        ],
        "defaultControls": {
          "padding": true,
          "blockGap": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowSizingOnChildren": true
      }
    }
  },
  "heading": {
    "name": "core/heading",
    "title": "Heading",
    "category": "text",
    "description": "Introduce new sections and organize content to help visitors (and search engines) understand the structure of your content.",
    "keywords": [
      "title",
      "subtitle"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "home-link": {
    "name": "core/home-link",
    "title": "Home Link",
    "category": "design",
    "description": "Create a link that always points to the homepage of the site. Usually not necessary if there is already a site title link present in the header.",
    "keywords": [],
    "parent": [
      "core/navigation"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": false,
          "radius": false,
          "style": false,
          "width": false
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "html": {
    "name": "core/html",
    "title": "Custom HTML",
    "category": "widgets",
    "description": "Add custom HTML code and preview it as you edit.",
    "keywords": [
      "embed"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": false,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "icon": {
    "name": "core/icon",
    "title": "Icon",
    "category": "media",
    "description": "Insert an SVG icon.",
    "keywords": [
      "icon",
      "svg"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "left",
        "center",
        "right"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": false,
          "radius": false,
          "style": false,
          "width": false
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": true,
        "aspectRatio": false,
        "defaultControls": {
          "width": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "layout": false
    }
  },
  "image": {
    "name": "core/image",
    "title": "Image",
    "category": "media",
    "description": "Insert an image to make a visual statement.",
    "keywords": [
      "img",
      "photo",
      "picture"
    ],
    "hasTagName": false,
    "styles": [
      {
        "name": "default",
        "label": "Default",
        "isDefault": true
      },
      {
        "name": "rounded",
        "label": "Rounded"
      }
    ],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "left",
        "center",
        "right",
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": false,
        "gradients": false,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": false,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "width": true
        }
      },
      "spacing": {
        "padding": false,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "filter": {
        "duotone": true
      },
      "layout": false
    }
  },
  "latest-comments": {
    "name": "core/latest-comments",
    "title": "Latest Comments",
    "category": "widgets",
    "description": "Display a list of your most recent comments.",
    "keywords": [
      "recent comments"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "latest-posts": {
    "name": "core/latest-posts",
    "title": "Latest Posts",
    "category": "widgets",
    "description": "Display a list of your most recent posts.",
    "keywords": [
      "recent posts"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": {
          "__experimentalDefault": "1.25em"
        },
        "defaultControls": {
          "blockGap": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": true
    }
  },
  "legacy-widget": {
    "name": "core/legacy-widget",
    "title": "Legacy Widget",
    "category": "widgets",
    "description": "Display a legacy widget.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": false,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "list": {
    "name": "core/list",
    "title": "List",
    "category": "text",
    "description": "An organized collection of items displayed in a specific order.",
    "keywords": [
      "bullet list",
      "ordered list",
      "numbered list"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "list-item": {
    "name": "core/list-item",
    "title": "List Item",
    "category": "text",
    "description": "An individual item within a list.",
    "keywords": [],
    "parent": [
      "core/list"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": false,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "loginout": {
    "name": "core/loginout",
    "title": "Login/out",
    "category": "theme",
    "description": "Show login & logout links.",
    "keywords": [
      "login",
      "logout",
      "form"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "math": {
    "name": "core/math",
    "title": "Math",
    "category": "text",
    "description": "Display mathematical notation using LaTeX.",
    "keywords": [
      "equation",
      "formula",
      "latex",
      "mathematics"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": false,
        "textAlign": false,
        "fontFamily": false,
        "fontWeight": false,
        "fontStyle": false,
        "textTransform": false,
        "textDecoration": false,
        "letterSpacing": false,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "media-text": {
    "name": "core/media-text",
    "title": "Media & Text",
    "category": "media",
    "description": "Set media and words side-by-side for a richer layout.",
    "keywords": [
      "image",
      "video"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": true,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "filter": {
        "duotone": true
      },
      "layout": false
    }
  },
  "missing": {
    "name": "core/missing",
    "title": "Unsupported",
    "category": "text",
    "description": "Your site doesn’t include support for this block.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": false,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "more": {
    "name": "core/more",
    "title": "More",
    "category": "design",
    "description": "Content before this block is shown in the excerpt on blog and archive pages. Where a theme shows the full content instead, visitors get a “Read more” link to the rest of the post.",
    "keywords": [
      "read more"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": false,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "navigation": {
    "name": "core/navigation",
    "title": "Navigation",
    "category": "theme",
    "description": "A collection of blocks that allow visitors to get around your site.",
    "keywords": [
      "menu",
      "navigation",
      "links"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": true,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": false,
      "positionSticky": false,
      "spacing": {
        "padding": false,
        "margin": false,
        "blockGap": true,
        "defaultControls": {
          "blockGap": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowSwitching": false,
        "allowInheriting": false,
        "allowVerticalAlignment": false,
        "allowSizingOnChildren": true,
        "default": {
          "type": "flex"
        }
      }
    }
  },
  "navigation-link": {
    "name": "core/navigation-link",
    "title": "Navigation Link",
    "category": "design",
    "description": "Add a page, link, or another item to your navigation.",
    "keywords": [],
    "parent": [
      "core/navigation"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "navigation-overlay-close": {
    "name": "core/navigation-overlay-close",
    "title": "Navigation Overlay Close",
    "category": "design",
    "description": "A customizable button to close overlays.",
    "keywords": [
      "close",
      "overlay",
      "navigation",
      "menu"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "padding": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "navigation-submenu": {
    "name": "core/navigation-submenu",
    "title": "Submenu",
    "category": "design",
    "description": "Add a submenu to your navigation.",
    "keywords": [],
    "parent": [
      "core/navigation"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "nextpage": {
    "name": "core/nextpage",
    "title": "Page Break",
    "category": "design",
    "description": "Separate your content into a multi-page experience.",
    "keywords": [
      "next page",
      "pagination"
    ],
    "parent": [
      "core/post-content"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": false,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "page-list": {
    "name": "core/page-list",
    "title": "Page List",
    "category": "widgets",
    "description": "Display a list of all pages.",
    "keywords": [
      "menu",
      "navigation"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "padding": false,
          "margin": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "page-list-item": {
    "name": "core/page-list-item",
    "title": "Page List Item",
    "category": "widgets",
    "description": "Displays a page inside a list of all pages.",
    "keywords": [
      "page",
      "menu",
      "navigation"
    ],
    "parent": [
      "core/page-list"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "paragraph": {
    "name": "core/paragraph",
    "title": "Paragraph",
    "category": "text",
    "description": "Start with the basic building block of all narrative.",
    "keywords": [
      "text"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": false,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "pattern": {
    "name": "core/pattern",
    "title": "Pattern Placeholder",
    "category": "theme",
    "description": "Show a block pattern.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "playlist": {
    "name": "core/playlist",
    "title": "Playlist",
    "category": "media",
    "description": "Embed a simple playlist.",
    "keywords": [
      "music",
      "sound"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": false,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "style": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": false,
        "textAlign": false,
        "fontFamily": false,
        "fontWeight": false,
        "fontStyle": false,
        "textTransform": false,
        "textDecoration": false,
        "letterSpacing": false,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "playlist-track": {
    "name": "core/playlist-track",
    "title": "Playlist track",
    "category": "media",
    "description": "Playlist track.",
    "keywords": [
      "music",
      "sound"
    ],
    "parent": [
      "core/playlist"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "post-author": {
    "name": "core/post-author",
    "title": "Author (deprecated)",
    "category": "theme",
    "description": "This block is deprecated. Please use the Avatar block, the Author Name block, and the Author Biography block instead.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "filter": {
        "duotone": true
      },
      "layout": false
    }
  },
  "post-author-biography": {
    "name": "core/post-author-biography",
    "title": "Author Biography",
    "category": "theme",
    "description": "The author biography.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-author-name": {
    "name": "core/post-author-name",
    "title": "Author Name",
    "category": "theme",
    "description": "The author name.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-comments-count": {
    "name": "core/post-comments-count",
    "title": "Comments Count",
    "category": "theme",
    "description": "Display a post's comments count.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-comments-form": {
    "name": "core/post-comments-form",
    "title": "Comments Form",
    "category": "theme",
    "description": "Display a post's comments form.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": false,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-comments-link": {
    "name": "core/post-comments-link",
    "title": "Comments Link",
    "category": "theme",
    "description": "Displays the link to the current post comments.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": false,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "link": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-content": {
    "name": "core/post-content",
    "title": "Content",
    "category": "theme",
    "description": "Displays the contents of a post or page.",
    "keywords": [],
    "hasTagName": true,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": false,
          "text": false
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": true,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": true
    }
  },
  "post-date": {
    "name": "core/post-date",
    "title": "Date",
    "category": "theme",
    "description": "Display a custom date.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-excerpt": {
    "name": "core/post-excerpt",
    "title": "Excerpt",
    "category": "theme",
    "description": "Display the excerpt.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-featured-image": {
    "name": "core/post-featured-image",
    "title": "Featured Image",
    "category": "theme",
    "description": "Display a post's featured image.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "left",
        "right",
        "center",
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": false,
        "gradients": false,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "width": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "filter": {
        "duotone": true
      },
      "layout": false
    }
  },
  "post-navigation-link": {
    "name": "core/post-navigation-link",
    "title": "Post Navigation Link",
    "category": "theme",
    "description": "Displays the next or previous post link that is adjacent to the current post.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": false,
          "radius": false,
          "style": false,
          "width": false
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-template": {
    "name": "core/post-template",
    "title": "Post Template",
    "category": "theme",
    "description": "Contains the block elements used to render a post, like the title, date, featured image, content or excerpt, and more.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": {
          "__experimentalDefault": "1.25em"
        },
        "defaultControls": {
          "blockGap": true,
          "padding": false,
          "margin": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": true
    }
  },
  "post-terms": {
    "name": "core/post-terms",
    "title": "Post Terms",
    "category": "theme",
    "description": "Post terms.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-time-to-read": {
    "name": "core/post-time-to-read",
    "title": "Time to Read",
    "category": "theme",
    "description": "Show minutes required to finish reading the post. Can also show a word count.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "post-title": {
    "name": "core/post-title",
    "title": "Title",
    "category": "theme",
    "description": "Displays the title of a post, page, or any other content-type.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "preformatted": {
    "name": "core/preformatted",
    "title": "Preformatted",
    "category": "text",
    "description": "Add text that respects your spacing and tabs, and also allows styling.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "pullquote": {
    "name": "core/pullquote",
    "title": "Pullquote",
    "category": "text",
    "description": "Give special visual emphasis to a quote from your text.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "left",
        "right",
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "query": {
    "name": "core/query",
    "title": "Query Loop",
    "category": "theme",
    "description": "An advanced block that allows displaying post types based on different query parameters and visual configurations.",
    "keywords": [
      "posts",
      "list",
      "blog",
      "blogs",
      "custom post types"
    ],
    "hasTagName": true,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": false,
      "positionSticky": false,
      "spacing": {
        "padding": false,
        "margin": false,
        "blockGap": true,
        "defaultControls": {}
      },
      "layout": true
    }
  },
  "query-no-results": {
    "name": "core/query-no-results",
    "title": "No Results",
    "category": "theme",
    "description": "Contains the block elements used to render content when no query results are found.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "query-pagination": {
    "name": "core/query-pagination",
    "title": "Pagination",
    "category": "theme",
    "description": "Displays a paginated navigation to next/previous set of posts, when applicable.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": false,
          "radius": false,
          "style": false,
          "width": false
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowSwitching": false,
        "allowInheriting": false,
        "default": {
          "type": "flex"
        }
      }
    }
  },
  "query-pagination-next": {
    "name": "core/query-pagination-next",
    "title": "Next Page",
    "category": "theme",
    "description": "Displays the next posts page link.",
    "keywords": [],
    "parent": [
      "core/query-pagination"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "query-pagination-numbers": {
    "name": "core/query-pagination-numbers",
    "title": "Page Numbers",
    "category": "theme",
    "description": "Displays a list of page numbers for pagination.",
    "keywords": [],
    "parent": [
      "core/query-pagination"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "query-pagination-previous": {
    "name": "core/query-pagination-previous",
    "title": "Previous Page",
    "category": "theme",
    "description": "Displays the previous posts page link.",
    "keywords": [],
    "parent": [
      "core/query-pagination"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "query-title": {
    "name": "core/query-title",
    "title": "Query Title",
    "category": "theme",
    "description": "Display the query title.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "query-total": {
    "name": "core/query-total",
    "title": "Query Total",
    "category": "theme",
    "description": "Display the total number of results in a query.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "quote": {
    "name": "core/quote",
    "title": "Quote",
    "category": "text",
    "description": "Give quoted text visual emphasis. \"In quoting others, we cite ourselves.\" — Julio Cortázar",
    "keywords": [
      "blockquote",
      "cite"
    ],
    "hasTagName": false,
    "styles": [
      {
        "name": "default",
        "label": "Default",
        "isDefault": true
      },
      {
        "name": "plain",
        "label": "Plain"
      }
    ],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": true,
      "align": [
        "left",
        "right",
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "style": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {
          "minHeight": false
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": {
        "allowEditing": false
      }
    }
  },
  "read-more": {
    "name": "core/read-more",
    "title": "Read More",
    "category": "theme",
    "description": "Displays the link of a post, page, or any other content-type.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "width": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": false,
        "defaultControls": {
          "padding": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true,
          "textDecoration": true
        }
      },
      "layout": false
    }
  },
  "rss": {
    "name": "core/rss",
    "title": "RSS",
    "category": "widgets",
    "description": "Display entries from any RSS or Atom feed.",
    "keywords": [
      "atom",
      "feed"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "padding": false,
          "margin": false
        }
      },
      "layout": false
    }
  },
  "search": {
    "name": "core/search",
    "title": "Search",
    "category": "widgets",
    "description": "Help visitors find your content.",
    "keywords": [
      "find"
    ],
    "hasTagName": true,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "left",
        "center",
        "right"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "radius": true,
          "width": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "separator": {
    "name": "core/separator",
    "title": "Separator",
    "category": "design",
    "description": "Create a break between ideas or sections with a horizontal separator.",
    "keywords": [
      "horizontal-line",
      "hr",
      "divider"
    ],
    "hasTagName": true,
    "styles": [
      {
        "name": "default",
        "label": "Default",
        "isDefault": true
      },
      {
        "name": "wide",
        "label": "Wide Line"
      },
      {
        "name": "dots",
        "label": "Dots"
      }
    ],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "center",
        "wide",
        "full"
      ],
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": false,
        "defaultControls": {
          "background": true
        }
      },
      "spacing": {
        "padding": false,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": false,
        "defaultControls": {}
      },
      "layout": false
    }
  },
  "shortcode": {
    "name": "core/shortcode",
    "title": "Shortcode",
    "category": "widgets",
    "description": "Insert additional custom elements with a WordPress shortcode.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": false,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "site-logo": {
    "name": "core/site-logo",
    "title": "Site Logo",
    "category": "theme",
    "description": "Display an image to represent this site. Update this block and the changes apply everywhere.",
    "keywords": [],
    "hasTagName": false,
    "styles": [
      {
        "name": "default",
        "label": "Default",
        "isDefault": true
      },
      {
        "name": "rounded",
        "label": "Rounded"
      }
    ],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": false,
        "gradients": false,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "filter": {
        "duotone": true
      },
      "layout": false
    }
  },
  "site-tagline": {
    "name": "core/site-tagline",
    "title": "Site Tagline",
    "category": "theme",
    "description": "Describe in a few words what this site is about. This is important for search results, sharing on social media, and gives overall clarity to visitors.",
    "keywords": [
      "description"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "site-title": {
    "name": "core/site-title",
    "title": "Site Title",
    "category": "theme",
    "description": "Displays the name of this site. Update the block, and the changes apply everywhere it’s used. This will also appear in the browser title bar and in search results.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "social-link": {
    "name": "core/social-link",
    "title": "Social Icon",
    "category": "widgets",
    "description": "Display an icon linking to a social profile or site.",
    "keywords": [],
    "parent": [
      "core/social-links"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "social-links": {
    "name": "core/social-links",
    "title": "Social Icons",
    "category": "widgets",
    "description": "Display icons linking to your social profiles or sites.",
    "keywords": [
      "links"
    ],
    "hasTagName": false,
    "styles": [
      {
        "name": "default",
        "label": "Default",
        "isDefault": true
      },
      {
        "name": "logos-only",
        "label": "Logos Only"
      },
      {
        "name": "pill-shape",
        "label": "Pill Shape"
      }
    ],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "left",
        "center",
        "right"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": false,
        "defaultControls": {
          "background": false
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": [
          "horizontal",
          "vertical"
        ],
        "defaultControls": {
          "blockGap": true,
          "margin": true,
          "padding": false
        }
      },
      "layout": {
        "allowSwitching": false,
        "allowInheriting": false,
        "allowVerticalAlignment": false,
        "default": {
          "type": "flex"
        }
      }
    }
  },
  "spacer": {
    "name": "core/spacer",
    "title": "Spacer",
    "category": "design",
    "description": "Add white space between blocks and customize its height.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "spacing": {
        "padding": false,
        "margin": [
          "top",
          "bottom"
        ],
        "blockGap": false,
        "defaultControls": {
          "margin": true
        }
      },
      "layout": false
    }
  },
  "tab-list": {
    "name": "core/tab-list",
    "title": "Tab List",
    "category": "design",
    "description": "Display the tab buttons for a tabbed interface.",
    "keywords": [],
    "parent": [
      "core/tabs"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": true,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": false,
        "blockGap": true,
        "defaultControls": {
          "padding": true,
          "blockGap": true
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": false,
        "textTransform": true,
        "textDecoration": false,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {}
      },
      "layout": {
        "default": {
          "type": "flex",
          "flexWrap": "wrap"
        },
        "allowVerticalAlignment": false,
        "allowOrientation": false,
        "allowWrap": false
      }
    }
  },
  "tab-panel": {
    "name": "core/tab-panel",
    "title": "Tab Panel",
    "category": "design",
    "description": "Content for a tab in a tabbed interface.",
    "keywords": [],
    "parent": [
      "core/tab-panels"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": false,
        "blockGap": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true,
          "__experimentalFontFamily": true
        }
      },
      "layout": true
    }
  },
  "tab-panels": {
    "name": "core/tab-panels",
    "title": "Tab Panels",
    "category": "design",
    "description": "Container for tab panel content in a tabbed interface.",
    "keywords": [],
    "parent": [
      "core/tabs"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": false,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": false,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {}
      },
      "layout": false
    }
  },
  "table": {
    "name": "core/table",
    "title": "Table",
    "category": "text",
    "description": "Create structured content in rows and columns to display information.",
    "keywords": [],
    "hasTagName": false,
    "styles": [
      {
        "name": "regular",
        "label": "Default",
        "isDefault": true
      },
      {
        "name": "stripes",
        "label": "Stripes"
      }
    ],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": false,
        "backgroundSize": false,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": false,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "style": true,
          "width": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "tabs": {
    "name": "core/tabs",
    "title": "Tabs",
    "category": "design",
    "description": "Display content in a tabbed interface to help users navigate detailed content with ease.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "text": true,
          "background": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": false,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": true,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": false,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {}
      },
      "layout": {
        "allowEditing": false
      }
    }
  },
  "tag-cloud": {
    "name": "core/tag-cloud",
    "title": "Tag Cloud",
    "category": "widgets",
    "description": "A cloud of popular keywords, each sized by how often it appears.",
    "keywords": [],
    "hasTagName": false,
    "styles": [
      {
        "name": "default",
        "label": "Default",
        "isDefault": true
      },
      {
        "name": "outline",
        "label": "Outline"
      }
    ],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": false,
        "background": true,
        "gradients": false,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": false,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": false,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {}
      },
      "layout": false
    }
  },
  "template-part": {
    "name": "core/template-part",
    "title": "Template Part",
    "category": "theme",
    "description": "Edit the different global regions of your site, like the header, footer, sidebar, or create your own.",
    "keywords": [],
    "hasTagName": true,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "term-count": {
    "name": "core/term-count",
    "title": "Term Count",
    "category": "theme",
    "description": "Displays the post count of a taxonomy term.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": false,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {}
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "term-description": {
    "name": "core/term-description",
    "title": "Term Description",
    "category": "theme",
    "description": "Display the description of categories, tags and custom taxonomies when viewing an archive.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": false,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "radius": true,
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "term-name": {
    "name": "core/term-name",
    "title": "Term Name",
    "category": "theme",
    "description": "Displays the name of a taxonomy term.",
    "keywords": [
      "term title"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true,
          "link": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {
          "color": true,
          "width": true,
          "style": true
        }
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {}
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "term-template": {
    "name": "core/term-template",
    "title": "Term Template",
    "category": "theme",
    "description": "Contains the block elements used to render a taxonomy term, like the name, description, and more.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": true,
        "button": true,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": {
          "__experimentalDefault": "1.25em"
        },
        "defaultControls": {
          "blockGap": true,
          "padding": false,
          "margin": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": false,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": false,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": true
    }
  },
  "terms-query": {
    "name": "core/terms-query",
    "title": "Terms Query",
    "category": "theme",
    "description": "An advanced block that allows displaying taxonomy terms based on different query parameters and visual configurations.",
    "keywords": [
      "terms",
      "taxonomy",
      "categories",
      "tags",
      "list"
    ],
    "hasTagName": true,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": [
        "wide",
        "full"
      ],
      "shadow": false,
      "positionSticky": false,
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": true,
        "defaultControls": {}
      },
      "layout": true
    }
  },
  "text-columns": {
    "name": "core/text-columns",
    "title": "Text Columns (deprecated)",
    "category": "design",
    "description": "This block is deprecated. Please use the Columns block instead.",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  },
  "verse": {
    "name": "core/verse",
    "title": "Poetry",
    "category": "text",
    "description": "Insert poetry. Use special spacing formats. Or quote song lyrics.",
    "keywords": [
      "poetry",
      "poem",
      "verse",
      "stanza",
      "song",
      "lyrics"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": true,
      "positionSticky": false,
      "color": {
        "text": true,
        "background": true,
        "gradients": true,
        "link": true,
        "heading": false,
        "button": false,
        "enableContrastChecker": true,
        "defaultControls": {
          "background": true,
          "text": true
        }
      },
      "background": {
        "backgroundImage": true,
        "backgroundSize": true,
        "gradient": true,
        "defaultControls": {
          "backgroundImage": true,
          "gradient": true
        }
      },
      "border": {
        "color": true,
        "radius": true,
        "style": true,
        "width": true,
        "defaultControls": {}
      },
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {
          "minHeight": false
        }
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "typography": {
        "fontSize": true,
        "lineHeight": true,
        "textAlign": true,
        "fontFamily": true,
        "fontWeight": true,
        "fontStyle": true,
        "textTransform": true,
        "textDecoration": true,
        "letterSpacing": true,
        "writingMode": true,
        "defaultControls": {
          "fontSize": true
        }
      },
      "layout": false
    }
  },
  "video": {
    "name": "core/video",
    "title": "Video",
    "category": "media",
    "description": "Embed a video from your media library or upload a new one.",
    "keywords": [
      "movie"
    ],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": true,
      "ariaLabel": false,
      "html": true,
      "customClassName": true,
      "allowedBlocks": false,
      "align": true,
      "shadow": true,
      "positionSticky": false,
      "dimensions": {
        "minHeight": true,
        "minWidth": true,
        "width": false,
        "aspectRatio": false,
        "defaultControls": {}
      },
      "spacing": {
        "padding": true,
        "margin": true,
        "blockGap": false,
        "defaultControls": {
          "margin": false,
          "padding": false
        }
      },
      "filter": {
        "duotone": true
      },
      "layout": false
    }
  },
  "widget-group": {
    "name": "core/widget-group",
    "title": "Widget Group",
    "category": "widgets",
    "description": "",
    "keywords": [],
    "hasTagName": false,
    "styles": [],
    "supports": {
      "anchor": false,
      "ariaLabel": false,
      "html": false,
      "customClassName": true,
      "allowedBlocks": false,
      "align": false,
      "shadow": false,
      "positionSticky": false,
      "layout": false
    }
  }
};
