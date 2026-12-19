<?php
// Isolated PHP escaping and shortcode access tests; not a substitute for a WordPress end-to-end test.
define('ABSPATH', '/');
function add_action(...$args){}
function esc_attr($s){return htmlspecialchars($s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function esc_html($s){return esc_attr($s);}
function esc_html__($s,$domain){return esc_html($s);}
function get_block_wrapper_attributes(){return 'class="wp-block-kumo-hq-recipe-visualizer"';}
function wp_enqueue_script($handle){}
function wp_enqueue_style($handle){}
function shortcode_atts($defaults,$attrs,$tag){return array_merge($defaults,$attrs);}
function absint($n){return abs((int)$n);}
function is_post_publicly_viewable($p){return true;}
function get_post($id){return $GLOBALS['posts'][$id]??null;}
function parse_blocks($content){return $GLOBALS['blocks'];}
function check($condition,$message){if(!$condition){fwrite(STDERR,$message.PHP_EOL);exit(1);}}
require __DIR__.'/../plugin/recipe-visualizer.php';
$recipe=json_encode(array('title'=>'<img src=x onerror=alert(1)>','ingredients'=>array(),'actions'=>array(),'final'=>'x'));
$attrs=array('recipeJSON'=>$recipe,'displayJSON'=>'{}');
$markup=kumo_rv_render_block($attrs);
check(strpos($markup,'<img src=x')===false,'Title or data was not escaped');
check(strpos($markup,'data-external-artwork="false"')!==false,'Opt-in default is not false');
check(strpos(kumo_rv_render_block(array_merge($attrs,array('externalArtwork'=>true))),'data-external-artwork="true"')!==false,'Explicit opt-in lost');
check(kumo_rv_render_block(array('recipeJSON'=>'bad'))==='','Invalid JSON not rejected');
$GLOBALS['blocks']=array(array('blockName'=>'kumo-hq/recipe-visualizer','attrs'=>$attrs));
$GLOBALS['posts']=array(1=>(object)array('post_status'=>'publish','post_password'=>'','post_content'=>'x'),2=>(object)array('post_status'=>'private','post_password'=>'','post_content'=>'x'),3=>(object)array('post_status'=>'publish','post_password'=>'secret','post_content'=>'x'));
check(kumo_rv_shortcode(array('post_id'=>1))!=='','Published shortcode missing');
check(kumo_rv_shortcode(array('post_id'=>2))==='','Private post exposed');
check(kumo_rv_shortcode(array('post_id'=>3))==='','Protected post exposed');
echo "PHP escaping, privacy and shortcode tests passed.\n";
