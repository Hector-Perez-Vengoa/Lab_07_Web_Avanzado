import bcrypt from 'bcrypt';
import userRepository from '../repositories/UserRepository.js';
import roleRepository from '../repositories/RoleRepository.js';

export default async function seedAdmin() {
  const adminEmail = 'admin@gmail.com';
  const adminPassword = 'Holamundo1@';
  const adminName = 'Admin';
  const adminLastName = 'User';
  const adminPhone = '000000000';
  const adminBirthdate = '1990-01-01';

  // Si ya existe, no hacer nada
  const existing = await userRepository.findByEmail(adminEmail);
  if (existing) {
    console.log('Admin ya existe:', adminEmail);
    return;
  }

  // Asegurar rol admin
  let adminRole = await roleRepository.findByName('admin');
  if (!adminRole) {
    adminRole = await roleRepository.create({ name: 'admin' });
  }

  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '10', 10);
  const hashed = await bcrypt.hash(adminPassword, saltRounds);

  await userRepository.create({
    email: adminEmail,
    password: hashed,
    name: adminName,
    lastName: adminLastName,
    phoneNumer: adminPhone,
    birthdate: new Date(adminBirthdate),
    roles: [adminRole._id]
  });

  console.log('Admin creado:', adminEmail);
}
