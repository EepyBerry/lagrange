{
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  outputs = { self, nixpkgs }:
    let
      systems = [ "x86_64-linux" "x86_64-darwin" "aarch64-linux" "aarch64-darwin" ];
      forAllSystems = f:
        nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          name = "devshell-lagrange";
          packages = with pkgs; [
            nodejs_24
            pnpm_11
            git
          ];

          shellHook = ''
            echo "DevShell ready: node $(node --version) - pnpm $(pnpm --version)"
          '';
        };
      });
    };
}
