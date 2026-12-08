# Image for the staging environment only; production runs the published API on systemd.

FROM node:24-bookworm-slim AS client
# Without .git the prepare script cannot install the pre-commit hook, and an image needs none
ENV CI=true \
    SKIP_INSTALL_SIMPLE_GIT_HOOKS=1
RUN corepack enable && corepack prepare pnpm@12 --activate
WORKDIR /src/client
COPY client/package.json client/pnpm-lock.yaml client/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY client/ ./
RUN pnpm build

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS server
ENV DOTNET_NOLOGO=true \
    DOTNET_CLI_TELEMETRY_OPTOUT=true
WORKDIR /src
COPY server/ server/
RUN dotnet publish server/API -c Release -o /app/server/API/publish
# Railway's pre-deploy command runs this bundle, so staging never needs `dotnet ef database update`
RUN dotnet tool install --global dotnet-ef --version 9.0.12
ENV PATH="$PATH:/root/.dotnet/tools"
# EfContextFactory requires DB_* even though building the bundle never connects; the real values come at run time
RUN DB_HOST=unused DB_NAME=unused DB_USER=unused \
    dotnet ef migrations bundle --project server/Context --startup-project server/Context --configuration Release -o /app/efbundle

FROM mcr.microsoft.com/dotnet/aspnet:9.0
# Program.cs looks for the client three folders above the published dll
COPY --from=server /app/server/API/publish /app/server/API/publish
COPY --from=server /app/efbundle /app/efbundle
COPY --from=client /src/client/dist/drs-zona/browser /app/client/dist/drs-zona/browser
# MapFallbackToFile reads index.html from the web root (publish/wwwroot); in production nginx answers deep links instead
COPY --from=client /src/client/dist/drs-zona/browser/index.html /app/server/API/publish/wwwroot/index.html
WORKDIR /app/server/API/publish
ENV ASPNETCORE_URLS=http://0.0.0.0:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "API.dll"]
