# server-based syntax
# ======================
# Defines a single server with a list of roles and multiple properties.
# You can define all roles on a single server, or split them:

server "app1301.vc", user: "webrtc", roles: %w{app}
server "app1302.vc", user: "webrtc", roles: %w{app}
server "app1303.vc", user: "webrtc", roles: %w{app}
server "app1351.vc", user: "webrtc", roles: %w{app}
server "app1352.vc", user: "webrtc", roles: %w{app}
server "app1353.vc", user: "webrtc", roles: %w{app}
set :deploy_to, "/data/app/mobile"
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
        execute 'pm2' , 'stop', 'Mobile'
      end
    end
  end

  desc 'Delete PM2'
  task :delete_pm2 do
    on roles(:app) do
      within release_path do
        execute 'pm2' , 'delete', 'Mobile'
      end
    end
  end 

  desc 'Restart PM2'
  task :restart_pm2 do
    on roles(:app) do
      within release_path do
        execute 'pm2' , 'startOrRestart', 'ecosystem.config.js  --only Mobile'
      end
    end
  end

  # 2026-02-12: no need to scale, we have 8 cpu
  #
  # desc 'Scale PM2'
  # task :scale_pm2 do
  #   on roles(:app) do
  #    within release_path do
  #      execute 'pm2' , 'scale' , 'Mobile' , '8'
  #    end
  #  end
  # end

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

# server "example.com", user: "deploy", roles: %w{app web}, other_property: :other_value
# server "db.example.com", user: "deploy", roles: %w{db}



# role-based syntax
# ==================

# Defines a role with one or multiple servers. The primary server in each
# group is considered to be the first unless any hosts have the primary
# property set. Specify the username and a domain or IP for the server.
# Don't use `:all`, it's a meta role.

# role :app, %w{deploy@example.com}, my_property: :my_value
# role :web, %w{user1@primary.com user2@additional.com}, other_property: :other_value
# role :db,  %w{deploy@example.com}



# Configuration
# =============
# You can set any configuration variable like in config/deploy.rb
# These variables are then only loaded and set in this stage.
# For available Capistrano configuration variables see the documentation page.
# http://capistranorb.com/documentation/getting-started/configuration/
# Feel free to add new variables to customise your setup.



# Custom SSH Options
# ==================
# You may pass any option but keep in mind that net/ssh understands a
# limited set of options, consult the Net::SSH documentation.
# http://net-ssh.github.io/net-ssh/classes/Net/SSH.html#method-c-start
#
# Global options
# --------------
#  set :ssh_options, {
#    keys: %w(/home/user_name/.ssh/id_rsa),
#    forward_agent: false,
#    auth_methods: %w(password)
#  }
#
# The server-based syntax can be used to override options:
# ------------------------------------
# server "example.com",
#   user: "user_name",
#   roles: %w{web app},
#   ssh_options: {
#     user: "user_name", # overrides user setting above
#     keys: %w(/home/user_name/.ssh/id_rsa),
#     forward_agent: false,
#     auth_methods: %w(publickey password)
#     # password: "please use keys"
#   }
