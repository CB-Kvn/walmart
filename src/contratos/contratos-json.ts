const jsonContract1 = {
  "metadata": [
    "title",
    "description",
    "keywords",
    "author",
    "terms"
  ],
  "designTokens": {
    "colors": {
      "primary": "#000000",
      "secondary": "#666666",
      "accent": "#0066cc",
      "background": "#ffffff",
      "surface": "#ffffff",
      "text": {
        "primary": "#333333",
        "secondary": "#666666",
        "disabled": "#999999"
      },
      "border": "#e5e5e5",
      "error": "#dc2626",
      "warning": "#f59e0b",
      "success": "#10b981",
      "info": "#3b82f6"
    },
    "typography": {
      "fontFamily": {
        "primary": "Arial, sans-serif",
        "secondary": "Helvetica, sans-serif",
        "monospace": "Courier New, monospace"
      },
      "fontSize": {
        "xs": "12px",
        "sm": "14px",
        "base": "16px",
        "lg": "18px",
        "xl": "20px",
        "2xl": "24px",
        "3xl": "30px",
        "4xl": "36px"
      },
      "fontWeight": {
        "light": 300,
        "normal": 400,
        "medium": 500,
        "semibold": 600,
        "bold": 700
      },
      "lineHeight": {
        "tight": 1.25,
        "normal": 1.5,
        "relaxed": 1.75
      }
    },
    "spacing": {
      "xs": "4px",
      "sm": "8px",
      "md": "16px",
      "lg": "24px",
      "xl": "32px",
      "2xl": "48px",
      "3xl": "64px",
      "4xl": "96px"
    },
    "breakpoints": {
      "sm": "640px",
      "md": "768px",
      "lg": "1024px",
      "xl": "1280px",
      "2xl": "1536px"
    },
    "shadows": {
      "sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      "md": "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      "lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
      "xl": "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
    },
    "borders": {
      "width": {
        "thin": "1px",
        "medium": "2px",
        "thick": "4px"
      },
      "radius": {
        "none": "0",
        "sm": "2px",
        "md": "4px",
        "lg": "8px",
        "full": "9999px"
      }
    },
    "animations": {
      "duration": {
        "fast": "100ms",
        "normal": "200ms",
        "slow": "400ms",
        "slower": "800ms"
      },
      "easing": {
        "linear": "linear",
        "easeIn": "ease-in",
        "easeOut": "ease-out",
        "easeInOut": "ease-in-out",
        "bounce": "cubic-bezier(0.68, -0.55, 0.265, 1.55)"
      },
      "keyframes": {
        "fadeIn": "fadeIn 0.2s ease-in",
        "fadeOut": "fadeOut 0.2s ease-out",
        "slideUp": "slideUp 0.2s ease-out",
        "slideDown": "slideDown 0.2s ease-out",
        "pulse": "pulse 1s ease-in-out infinite"
      }
    },
    "zIndex": {
      "base": 0,
      "dropdown": 100,
      "sticky": 200,
      "fixed": 300,
      "modal": 400,
      "popover": 500,
      "tooltip": 600,
      "toast": 700
    },
    "transitions": {
      "all": "all 0.2s ease",
      "colors": "color 0.2s ease, background-color 0.2s ease",
      "opacity": "opacity 0.2s ease",
      "shadow": "box-shadow 0.2s ease",
      "transform": "transform 0.2s ease",
      "width": "width 0.2s ease",
      "height": "height 0.2s ease"
    }
  },
  "blocks": {
    "filter": {
      "excludedTypes": [
        "markdown"
      ]
    },
    "priority": [
      "heading",
      "image",
      "paragraph",
      "specs",
      "list",
      "cta",
      "video"
    ],
    "grouping": {
      "enabled": true,
      "groupBy": "type"
    }
  },
  "version": "1.0.0",
}

const jsonContract2 = {
  "metadata": [
    "title",
    "description",
    "keywords",
    "author",
    "terms"
  ],
  "designTokens": {
    "colors": {
      "primary": "#000000",
      "secondary": "#666666",
      "accent": "#0066cc",
      "background": "#ffffff",
      "surface": "#ffffff",
      "text": {
        "primary": "#333333",
        "secondary": "#666666",
        "disabled": "#999999"
      },
      "border": "#e5e5e5",
      "error": "#dc2626",
      "warning": "#f59e0b",
      "success": "#10b981",
      "info": "#3b82f6"
    },
    "typography": {
      "fontFamily": {
        "primary": "Arial, sans-serif",
        "secondary": "Helvetica, sans-serif",
        "monospace": "Courier New, monospace"
      },
      "fontSize": {
        "xs": "12px",
        "sm": "14px",
        "base": "16px",
        "lg": "18px",
        "xl": "20px",
        "2xl": "24px",
        "3xl": "30px",
        "4xl": "36px"
      },
      "fontWeight": {
        "light": 300,
        "normal": 400,
        "medium": 500,
        "semibold": 600,
        "bold": 700
      },
      "lineHeight": {
        "tight": 1.25,
        "normal": 1.5,
        "relaxed": 1.75
      }
    },
    "spacing": {
      "xs": "4px",
      "sm": "8px",
      "md": "16px",
      "lg": "24px",
      "xl": "32px",
      "2xl": "48px",
      "3xl": "64px",
      "4xl": "96px"
    },
    "breakpoints": {
      "sm": "640px",
      "md": "768px",
      "lg": "1024px",
      "xl": "1280px",
      "2xl": "1536px"
    },
    "shadows": {
      "sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      "md": "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      "lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
      "xl": "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
    },
    "borders": {
      "width": {
        "thin": "1px",
        "medium": "2px",
        "thick": "4px"
      },
      "radius": {
        "none": "0",
        "sm": "2px",
        "md": "4px",
        "lg": "8px",
        "full": "9999px"
      }
    },
    "animations": {
      "duration": {
        "fast": "100ms",
        "normal": "200ms",
        "slow": "400ms",
        "slower": "800ms"
      },
      "easing": {
        "linear": "linear",
        "easeIn": "ease-in",
        "easeOut": "ease-out",
        "easeInOut": "ease-in-out",
        "bounce": "cubic-bezier(0.68, -0.55, 0.265, 1.55)"
      },
      "keyframes": {
        "fadeIn": "fadeIn 0.2s ease-in",
        "fadeOut": "fadeOut 0.2s ease-out",
        "slideUp": "slideUp 0.2s ease-out",
        "slideDown": "slideDown 0.2s ease-out",
        "pulse": "pulse 1s ease-in-out infinite"
      }
    },
    "zIndex": {
      "base": 0,
      "dropdown": 100,
      "sticky": 200,
      "fixed": 300,
      "modal": 400,
      "popover": 500,
      "tooltip": 600,
      "toast": 700
    },
    "transitions": {
      "all": "all 0.2s ease",
      "colors": "color 0.2s ease, background-color 0.2s ease",
      "opacity": "opacity 0.2s ease",
      "shadow": "box-shadow 0.2s ease",
      "transform": "transform 0.2s ease",
      "width": "width 0.2s ease",
      "height": "height 0.2s ease"
    }
  },
  "blocks": {
    "filter": {
      "excludedTypes": ['markdown'] // Excluir markdown para mantener consistencia
    },
    "priority": ['heading', 'image', 'paragraph', 'specs', 'list', 'cta', 'video'],
    "grouping": {
      "enabled": true,
      "groupBy": 'type'
    }
  },
  "version": "1.0.0",
}

const jsonContract3 = {
  "metadata": [
    "title",
    "description",
    "keywords",
    "author",
    "terms"
  ],
  "designTokens": {
    "colors": {
      "primary": "#000000",
      "secondary": "#666666",
      "accent": "#0066cc",
      "background": "#ffffff",
      "surface": "#ffffff",
      "text": {
        "primary": "#333333",
        "secondary": "#666666",
        "disabled": "#999999"
      },
      "border": "#e5e5e5",
      "error": "#dc2626",
      "warning": "#f59e0b",
      "success": "#10b981",
      "info": "#3b82f6"
    },
    "typography": {
      "fontFamily": {
        "primary": "Arial, sans-serif",
        "secondary": "Helvetica, sans-serif",
        "monospace": "Courier New, monospace"
      },
      "fontSize": {
        "xs": "12px",
        "sm": "14px",
        "base": "16px",
        "lg": "18px",
        "xl": "20px",
        "2xl": "24px",
        "3xl": "30px",
        "4xl": "36px"
      },
      "fontWeight": {
        "light": 300,
        "normal": 400,
        "medium": 500,
        "semibold": 600,
        "bold": 700
      },
      "lineHeight": {
        "tight": 1.25,
        "normal": 1.5,
        "relaxed": 1.75
      }
    },
    "spacing": {
      "xs": "4px",
      "sm": "8px",
      "md": "16px",
      "lg": "24px",
      "xl": "32px",
      "2xl": "48px",
      "3xl": "64px",
      "4xl": "96px"
    },
    "breakpoints": {
      "sm": "640px",
      "md": "768px",
      "lg": "1024px",
      "xl": "1280px",
      "2xl": "1536px"
    },
    "shadows": {
      "sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      "md": "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      "lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
      "xl": "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
    },
    "borders": {
      "width": {
        "thin": "1px",
        "medium": "2px",
        "thick": "4px"
      },
      "radius": {
        "none": "0",
        "sm": "2px",
        "md": "4px",
        "lg": "8px",
        "full": "9999px"
      }
    },
    "animations": {
      "duration": {
        "fast": "100ms",
        "normal": "200ms",
        "slow": "400ms",
        "slower": "800ms"
      },
      "easing": {
        "linear": "linear",
        "easeIn": "ease-in",
        "easeOut": "ease-out",
        "easeInOut": "ease-in-out",
        "bounce": "cubic-bezier(0.68, -0.55, 0.265, 1.55)"
      },
      "keyframes": {
        "fadeIn": "fadeIn 0.2s ease-in",
        "fadeOut": "fadeOut 0.2s ease-out",
        "slideUp": "slideUp 0.2s ease-out",
        "slideDown": "slideDown 0.2s ease-out",
        "pulse": "pulse 1s ease-in-out infinite"
      }
    },
    "zIndex": {
      "base": 0,
      "dropdown": 100,
      "sticky": 200,
      "fixed": 300,
      "modal": 400,
      "popover": 500,
      "tooltip": 600,
      "toast": 700
    },
    "transitions": {
      "all": "all 0.2s ease",
      "colors": "color 0.2s ease, background-color 0.2s ease",
      "opacity": "opacity 0.2s ease",
      "shadow": "box-shadow 0.2s ease",
      "transform": "transform 0.2s ease",
      "width": "width 0.2s ease",
      "height": "height 0.2s ease"
    }
  },
  "blocks": {
    "filter": {
      "allowedTypes": ['heading', 'paragraph'],
      "headingLevels": [1, 2] // Solo mostrar h1 y h2
    },
    "priority": ['heading', 'paragraph']
  },
  "version": "1.0.0",
}

const jsonContract4 = {
  "metadata": [
    "title",
    "description",
    "keywords",
    "author",
    "terms"
  ],
  "designTokens": {
    "colors": {
      "primary": "#000000",
      "secondary": "#666666",
      "accent": "#0066cc",
      "background": "#ffffff",
      "surface": "#ffffff",
      "text": {
        "primary": "#333333",
        "secondary": "#666666",
        "disabled": "#999999"
      },
      "border": "#e5e5e5",
      "error": "#dc2626",
      "warning": "#f59e0b",
      "success": "#10b981",
      "info": "#3b82f6"
    },
    "typography": {
      "fontFamily": {
        "primary": "Arial, sans-serif",
        "secondary": "Helvetica, sans-serif",
        "monospace": "Courier New, monospace"
      },
      "fontSize": {
        "xs": "12px",
        "sm": "14px",
        "base": "16px",
        "lg": "18px",
        "xl": "20px",
        "2xl": "24px",
        "3xl": "30px",
        "4xl": "36px"
      },
      "fontWeight": {
        "light": 300,
        "normal": 400,
        "medium": 500,
        "semibold": 600,
        "bold": 700
      },
      "lineHeight": {
        "tight": 1.25,
        "normal": 1.5,
        "relaxed": 1.75
      }
    },
    "spacing": {
      "xs": "4px",
      "sm": "8px",
      "md": "16px",
      "lg": "24px",
      "xl": "32px",
      "2xl": "48px",
      "3xl": "64px",
      "4xl": "96px"
    },
    "breakpoints": {
      "sm": "640px",
      "md": "768px",
      "lg": "1024px",
      "xl": "1280px",
      "2xl": "1536px"
    },
    "shadows": {
      "sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      "md": "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      "lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
      "xl": "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
    },
    "borders": {
      "width": {
        "thin": "1px",
        "medium": "2px",
        "thick": "4px"
      },
      "radius": {
        "none": "0",
        "sm": "2px",
        "md": "4px",
        "lg": "8px",
        "full": "9999px"
      }
    },
    "animations": {
      "duration": {
        "fast": "100ms",
        "normal": "200ms",
        "slow": "400ms",
        "slower": "800ms"
      },
      "easing": {
        "linear": "linear",
        "easeIn": "ease-in",
        "easeOut": "ease-out",
        "easeInOut": "ease-in-out",
        "bounce": "cubic-bezier(0.68, -0.55, 0.265, 1.55)"
      },
      "keyframes": {
        "fadeIn": "fadeIn 0.2s ease-in",
        "fadeOut": "fadeOut 0.2s ease-out",
        "slideUp": "slideUp 0.2s ease-out",
        "slideDown": "slideDown 0.2s ease-out",
        "pulse": "pulse 1s ease-in-out infinite"
      }
    },
    "zIndex": {
      "base": 0,
      "dropdown": 100,
      "sticky": 200,
      "fixed": 300,
      "modal": 400,
      "popover": 500,
      "tooltip": 600,
      "toast": 700
    },
    "transitions": {
      "all": "all 0.2s ease",
      "colors": "color 0.2s ease, background-color 0.2s ease",
      "opacity": "opacity 0.2s ease",
      "shadow": "box-shadow 0.2s ease",
      "transform": "transform 0.2s ease",
      "width": "width 0.2s ease",
      "height": "height 0.2s ease"
    }
  },
  "blocks": {
    "filter": {
      "allowedTypes": ['heading', 'paragraph', 'image', 'specs', 'cta', 'video', 'list'],
      "headingLevels": [1, 2, 3, 4], // h1 a h4 para jerarquía completa
      "imageIndices": [0, 1, 2], // Primeras 3 imágenes
      "listTypes": ['ordered', 'unordered'], // Listas ordenadas y no ordenadas
    },
    "priority": ['heading', 'image', 'specs', 'cta', 'paragraph', 'list', 'video'],
    "grouping": {
      "enabled": true,
      "groupBy": 'content'
    }
  },
  "version": "1.0.0",
}


// Exportar todas las plantillas de contratos
export { jsonContract1, jsonContract2, jsonContract3, jsonContract4 };