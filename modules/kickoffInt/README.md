# kickoffInt Module

`kickoffInt` owns project integration customizations for `nodics.kickoff`.

The project module group makes this extension discoverable. None of the seven
Native Local server manifests selects it directly. Check the effective module
graph before adding behavior. Keep reusable functionality in its Framework
owner and use this module only for project-specific integrations.
