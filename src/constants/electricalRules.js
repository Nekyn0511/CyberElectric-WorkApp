// ===================================================
// CYBER ELECTRIC INSPECTOR
// Reglas Técnicas
// ===================================================

export const ELECTRICAL_RULES = {

    //==========================
    // Tensión nominal
    //==========================

    VOLTAGE_220:{

        nominal:220,

        min:209,

        max:231

    },

    VOLTAGE_380:{

        nominal:380,

        min:361,

        max:399

    },

    //==========================
    // Frecuencia
    //==========================

    FREQUENCY:{

        nominal:50,

        min:49.5,

        max:50.5

    },

    //==========================
    // Caída de tensión
    //==========================

    VOLTAGE_DROP:{

        good:3,

        warning:5

    },

    //==========================
    // Desbalance
    //==========================

    VOLTAGE_IMBALANCE:{

        good:2,

        warning:5

    },

    CURRENT_IMBALANCE:{

        good:10,

        warning:15

    }

}