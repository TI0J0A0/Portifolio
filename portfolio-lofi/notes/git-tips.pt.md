# Guia de comandos Git

Uma nota prática com comandos essenciais do Git, explicações rápidas e exemplos que posso reutilizar ao estudar ou ajudar outra pessoa.

## Mini-história do Git

Em abril de 2005, Linus Torvalds criou o Git para gerenciar o kernel do Linux. Antes do Git, sistemas
centralizados como CVS e Subversion eram mais lentos e mais rígidos. O Git trouxe desempenho,
branches leves e um fluxo de trabalho distribuído que mudou o desenvolvimento colaborativo.

## Comandos essenciais

### 1. Iniciar um repositório

```bash
# Em um diretório novo ou existente
git init
```

Isso cria a pasta `.git` e inicia o controle de versão.

### 2. Clonar um projeto remoto

```bash
git clone https://github.com/usuario/projeto.git
```

Baixa o projeto completo para a sua máquina.

### 3. Adicionar arquivos ao stage

```bash
# Adiciona um arquivo específico
git add arquivo.txt

# Adiciona todas as mudanças
git add .
```

Use antes de executar `git commit`.

### 4. Criar um commit

```bash
git commit -m "Implementa funcionalidade de login"
```

Registra no histórico do repositório as mudanças que estão no stage.

### 5. Ver o status atual

```bash
git status
```

Mostra arquivos modificados, não rastreados e no stage.

### 6. Ver o histórico de commits

```bash
git log --oneline
```

Exibe uma lista compacta de commits.

### 7. Trabalhar com branches

```bash
# Cria uma branch
git branch minha-feature

# Muda para a branch
git switch minha-feature
```

Branches ajudam a isolar o trabalho antes de fazer o merge de volta.
