import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'src', 'database');

export const dbService = {
    getUsers: () => {
        const data = fs.readFileSync(path.join(DB_PATH, 'usuarios.json'), 'utf8');
        return JSON.parse(data);
    },
    saveUser: (user: { phone: string, name: string, dni: string }) => {
        const users = dbService.getUsers();
        users.push(user);
        fs.writeFileSync(path.join(DB_PATH, 'usuarios.json'), JSON.stringify(users, null, 2));
    },
    getAgenda: () => {
        const data = fs.readFileSync(path.join(DB_PATH, 'agenda.json'), 'utf8');
        return JSON.parse(data);
    },
    updateAgenda: (id: number, available: boolean) => {
        const agenda = dbService.getAgenda();
        const index = agenda.findIndex((item: any) => item.id === id);
        if (index !== -1) {
            agenda[index].available = available;
            fs.writeFileSync(path.join(DB_PATH, 'agenda.json'), JSON.stringify(agenda, null, 2));
        }
    }
};
