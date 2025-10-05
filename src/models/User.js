import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
        validate: {
            validator: function (value) {
                // Permitir hash bcrypt (comienza con $2) para no invalidar contraseñas ya encriptadas
                if (typeof value === 'string' && value.startsWith('$2')) return true;
                // Reglas: min 8 chars, al menos 1 mayúscula, 1 dígito y 1 caracter especial de [# $ % & * @]
                const re = /^(?=.*[A-Z])(?=.*\d)(?=.*[#$%&*@]).{8,}$/;
                return re.test(value);
            },
            message: 'La contraseña debe tener mínimo 8 caracteres, al menos 1 mayúscula, 1 dígito y 1 caracter especial (# $ % & * @)'
        }
    },
    roles: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Role'
    }],
    name: {
        type: String,
        trim: true
    },
    // Campos agregados
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    phoneNumer: {
        type: String,
        required: true,
        trim: true
    },
    birthdate: {
        type: Date,
        required: true
    },
    url_profile: {
        type: String,
        trim: true
    },
    adress: {
        type: String,
        trim: true
    }
}, { timestamps: true });

// Virtual para calcular la edad a partir de birthdate (no se persiste en BD)
UserSchema.virtual('age').get(function () {
    if (!this.birthdate) return undefined;
    const today = new Date();
    let age = today.getFullYear() - this.birthdate.getFullYear();
    const m = today.getMonth() - this.birthdate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < this.birthdate.getDate())) {
        age--;
    }
    return age;
});

export default mongoose.model('User', UserSchema);