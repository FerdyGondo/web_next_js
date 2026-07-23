# server-based syntax
# ======================
# Defines a single server with a list of roles and multiple properties.
# You can define all roles on a single server, or split them:
# set :application, "vchat_design_nextjs"
# set :repo_url, "git@git001.vc:development/vchat_design_nextjs.git"

server "appstg1301.vc", user: "webrtc", roles: %w{app}
set :deploy_to, "/data/app/mb-design"
append :linked_files, ".env"
append :linked_dirs, "logs"

namespace :deploy do

  desc 'Install node modules'
  task :install_node_modules do
    on roles(:app) do
      within release_path do
        execute 'npm' , 'install'
      end
    end
  end

  desc 'Build Nextjs'
  task :build_nextjs do
    on roles(:app) do
      within release_path do
        execute 'npm' , 'run', 'build'
      end
    end
  end

  desc 'Stop PM2'
  task :stop_pm2 do
    on roles(:app) do
      within release_path do
        execute 'pm2' , 'stop', 'MB-Design'
      end
    end
  end

  desc 'Delete PM2'
  task :delete_pm2 do
    on roles(:app) do
      within release_path do
        execute 'pm2' , 'delete', 'MB-Design'
      end
    end
  end 

  desc 'Restart PM2'
  task :restart_pm2 do
    on roles(:app) do
      within release_path do
        execute 'pm2' , 'startOrRestart', 'ecosystem.config.js --only MB-Design'
      end
    end
  end

  desc 'Save PM2'
  task :save_pm2 do
    on roles(:app) do
      within release_path do
        execute 'pm2' , 'save'
      end
    end
  end

  after :publishing, :install_node_modules
  after :install_node_modules, :build_nextjs
  after :build_nextjs, :stop_pm2
  after :stop_pm2, :delete_pm2
  after :delete_pm2, :restart_pm2
  after :restart_pm2, :save_pm2
  
end