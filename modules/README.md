# Kickoff module group

The module loader traverses this directory to discover customer packages. Each
server selects the children it needs. The group itself stays outside the runtime.

Shared project behavior belongs to `kickoffCore`, API customizations to
`kickoffApi`, and integration customizations to `kickoffInt`. The reference
applications keep their Sample data and application-specific selections in
their own child packages. The standard configuration files at the group root
are empty.
