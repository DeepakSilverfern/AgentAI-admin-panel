import { QueryClient,QueryClientProvider } from '@tanstack/react-query';
import { render,screen,waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { KnowledgeView } from './knowledge-view';
const {GET,POST,PATCH,DELETE}=vi.hoisted(()=>({GET:vi.fn(),POST:vi.fn(),PATCH:vi.fn(),DELETE:vi.fn()}));vi.mock('@/lib/api/client',()=>({api:{GET,POST,PATCH,DELETE}}));
const base={id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',propertyId:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',name:'Staff manuals',description:'Maintenance guidance',documentCount:0,createdAt:new Date().toISOString()};
const ok=(data:unknown)=>({data,response:new Response(null,{status:200})});
function show(canEdit=true){const q=new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}});render(<QueryClientProvider client={q}><KnowledgeView canEdit={canEdit}/></QueryClientProvider>);}
beforeEach(()=>{vi.clearAllMocks();GET.mockImplementation(async(path:string)=>ok(path==='/v1/knowledge-bases'?[base]:{base,documents:[]}));POST.mockResolvedValue(ok({id:'doc'}));});
it('adds a document with explicit permissions and keeps the content in the request body only',async()=>{
 const u=userEvent.setup();show();await u.click(await screen.findByRole('button',{name:'Open knowledge base'}));await u.click(await screen.findByRole('button',{name:'Add document'}));
 expect(screen.getByLabelText('Who can retrieve this document?')).toHaveValue('managers');
 await u.type(screen.getByLabelText('Document title',{exact:false}),'Repair procedure');await u.type(screen.getByLabelText('Content',{exact:false}),'Turn off the equipment before maintenance.');await u.selectOptions(screen.getByLabelText('Who can retrieve this document?'),'staff');await u.click(screen.getByRole('button',{name:'Add and index document'}));
 await waitFor(()=>expect(POST).toHaveBeenCalledWith('/v1/knowledge-bases/{id}/documents',{params:{path:{id:base.id}},body:expect.objectContaining({title:'Repair procedure',access:'staff',roles:[]})}));
});
it('shows existing community guidance within Knowledge and gates management',async()=>{show(false);await screen.findByRole('button',{name:'Open knowledge base'});expect(screen.getByRole('link',{name:'Manage existing community guidance'})).toHaveAttribute('href','/policies');expect(screen.queryByRole('button',{name:'New knowledge base'})).toBeNull();});
