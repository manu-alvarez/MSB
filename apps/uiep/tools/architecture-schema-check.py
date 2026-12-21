"""Structural checks against externally supplied official schemas. No network, runtime, pull/apply."""
import argparse,json,zipfile,pathlib
from jsonschema import Draft4Validator,Draft7Validator
p=argparse.ArgumentParser(description=__doc__);p.add_argument('evidence',type=pathlib.Path);p.add_argument('compose_schema',type=pathlib.Path);p.add_argument('kubernetes_swagger',type=pathlib.Path);a=p.parse_args()
def extract(name,path):
 with zipfile.ZipFile(a.evidence/name) as z:return json.loads(z.read(path))
compose=json.loads(a.compose_schema.read_text())
# JSON syntax is a YAML 1.2 subset; Compose's format is checked as an object.
Draft7Validator(compose).validate(extract('infrastructure-stack.zip','architecture/compose.yaml'))
swagger=json.loads(a.kubernetes_swagger.read_text())
k8=extract('deployment-architecture.zip','architecture/kubernetes.json')
defs=swagger['definitions']
for obj in k8['items']:
 kind={'Deployment':'io.k8s.api.apps.v1.Deployment','NetworkPolicy':'io.k8s.api.networking.v1.NetworkPolicy'}[obj['kind']]
 Draft4Validator({'definitions':defs,'$ref':'#/definitions/'+kind}).validate(obj)
print('PASS Compose official schema; Kubernetes v1.34 Deployment and NetworkPolicy OpenAPI structural schemas (no runtime validation)')
