#!/bin/bash

sed -i~ "/<servers>/ a\
<server>\
  <id>azure-artifacts</id>\
  <username>${AZURE_ARTIFACTS_USER}</username>\
  <password>${AZURE_ARTIFACTS_PASSWORD}</password>\
</server>" /usr/share/maven/conf/settings.xml

# sed -i "/<profiles>/ a\
# <profile>\
#   <id>private-repo</id>\
#   <activation>\
#     <activeByDefault>true</activeByDefault>\
#   </activation>\
#   <repositories>\
#     <repository>\
#       <id>private-repo</id>\
#       <url>https://example.com/path/to/maven/repo/</url>\
#     </repository>\
#   </repositories>\
#   <pluginRepositories>\
#     <pluginRepository>\
#       <id>private-repo</id>\
#       <url>https://example.com/path/to/maven/repo/</url>\
#     </pluginRepository>\
#   </pluginRepositories>\
# </profile>" /usr/share/maven/conf/settings.xml