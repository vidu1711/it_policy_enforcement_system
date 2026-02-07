/**
 * Seed - Demo data: admin, team leads, members, projects, teams, tasks, chats
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Project from './models/Project.js';
import Team from './models/Team.js';
import Task from './models/Task.js';
import Chat from './models/Chat.js';

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/team-project-app');
    console.log('MongoDB connected');

    await User.deleteMany({});
    await Project.deleteMany({});
    await Team.deleteMany({});
    await Task.deleteMany({});
    await Chat.deleteMany({});

    const admin = await User.create({
      name: 'Admin User',
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
    });

    const lead1 = await User.create({
      name: 'Team Lead Alpha',
      username: 'lead1',
      email: 'lead1@example.com',
      password: 'lead123',
      role: 'teamlead',
    });
    const lead2 = await User.create({
      name: 'Team Lead Beta',
      username: 'lead2',
      email: 'lead2@example.com',
      password: 'lead123',
      role: 'teamlead',
    });

    const mem1 = await User.create({
      name: 'Member One',
      username: 'mem1',
      email: 'mem1@example.com',
      password: 'user123',
      role: 'member',
    });
    const mem2 = await User.create({
      name: 'Member Two',
      username: 'mem2',
      email: 'mem2@example.com',
      password: 'user123',
      role: 'member',
    });
    const mem3 = await User.create({
      name: 'Member Three',
      username: 'mem3',
      email: 'mem3@example.com',
      password: 'user123',
      role: 'member',
    });

    const proj1 = await Project.create({ name: 'Website Redesign', description: 'Frontend and backend overhaul' });
    const proj2 = await Project.create({ name: 'Mobile App', description: 'iOS and Android app' });

    const team1 = await Team.create({
      name: 'Frontend Team',
      project: proj1._id,
      teamLead: lead1._id,
      members: [mem1._id, mem2._id],
      progress: 0,
    });
    const team2 = await Team.create({
      name: 'Backend Team',
      project: proj2._id,
      teamLead: lead2._id,
      members: [mem3._id],
      progress: 0,
    });

    await User.findByIdAndUpdate(lead1._id, { team: team1._id, project: proj1._id });
    await User.findByIdAndUpdate(lead2._id, { team: team2._id, project: proj2._id });
    await User.findByIdAndUpdate(mem1._id, { team: team1._id, project: proj1._id });
    await User.findByIdAndUpdate(mem2._id, { team: team1._id, project: proj1._id });
    await User.findByIdAndUpdate(mem3._id, { team: team2._id, project: proj2._id });

    await Task.create({
      title: 'Design homepage',
      description: 'Wireframes and mockups',
      project: proj1._id,
      team: team1._id,
      assignee: mem1._id,
      assignedBy: lead1._id,
      priority: 'high',
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: 'in_progress',
      progress: 40,
    });
    await Task.create({
      title: 'Implement API',
      description: 'REST API for auth',
      project: proj1._id,
      team: team1._id,
      assignee: mem2._id,
      assignedBy: lead1._id,
      priority: 'medium',
      deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      status: 'todo',
      progress: 0,
    });
    await Task.create({
      title: 'Sprint planning',
      description: 'Lead sprint for Backend Team',
      project: proj2._id,
      team: team2._id,
      assignee: lead2._id,
      assignedBy: admin._id,
      priority: 'high',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'in_progress',
      progress: 60,
    });
    await Task.create({
      title: 'Database schema',
      description: 'MongoDB models',
      project: proj2._id,
      team: team2._id,
      assignee: mem3._id,
      assignedBy: lead2._id,
      priority: 'high',
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      status: 'in_progress',
      progress: 25,
    });

    const teamChat1 = await Chat.create({
      type: 'team',
      team: team1._id,
      participants: [lead1._id, mem1._id, mem2._id],
    });
    const teamChat2 = await Chat.create({
      type: 'team',
      team: team2._id,
      participants: [lead2._id, mem3._id],
    });
    const privateChat1 = await Chat.create({
      type: 'private',
      participants: [admin._id, lead1._id],
    });
    const privateChat2 = await Chat.create({
      type: 'private',
      participants: [admin._id, lead2._id],
    });

    console.log('Seed done.');
    console.log('Admin: admin@example.com / admin123');
    console.log('Team Lead 1: lead1@example.com / lead123');
    console.log('Team Lead 2: lead2@example.com / lead123');
    console.log('Member 1: mem1@example.com / user123');
    console.log('Member 2: mem2@example.com / user123');
    console.log('Member 3: mem3@example.com / user123');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
